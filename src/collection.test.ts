import { levels } from "./shelves";
import { expect, it } from "vite-plus/test";
import {
  clamp,
  wrap,
  collection,
  initialView,
  navigateCollection,
  sectorIndex,
  navigation,
  zoomDelta,
} from "./collection";
it("wraps around the collection in both directions", () => {
  expect(wrap(-1)).toBe(collection.length - 1);
  expect(wrap(collection.length)).toBe(0);
  expect(wrap(3)).toBe(3);
});
it("clamps zoom while preserving intermediate values", () => {
  expect([-1, 0, 0.5, 1, 2].map(clamp)).toEqual([0, 0, 0.5, 1, 1]);
});

it("places ten records across both walls in rows of three, three and four", () => {
  expect(levels.flatMap((level) => level.slots)).toHaveLength(collection.length);
  expect(levels.map(({ slots }) => slots.map((slot) => slot.wall))).toEqual([
    ["left", "back", "back"],
    ["left", "back", "back"],
    ["left", "back", "back", "back"],
  ]);
  expect(levels[0].length).toBeLessThan(levels[1].length);
  expect(levels[1].length).toBeLessThan(levels[2].length);
});

it("only extracts a record when its sleeve is fully focused", () => {
  const partial = navigateCollection(initialView, { type: "zoom", delta: 0.5 });
  expect(navigateCollection(partial, { type: "toggle" })).toEqual(partial);
  const focused = navigateCollection(partial, { type: "zoom", delta: 0.5 });
  const extracted = navigateCollection(focused, { type: "toggle" });
  expect(extracted.extracted).toBe(true);
  expect(navigateCollection(extracted, { type: "zoom", delta: -1 })).toEqual(extracted);
  expect(navigateCollection(extracted, { type: "toggle" })).toEqual(focused);
});

it("returns to the sleeve before the shelf, unless the shelf is requested directly", () => {
  const focused = navigateCollection(initialView, { type: "select", index: 2 });
  const extracted = navigateCollection(focused, { type: "toggle" });
  const sleeve = navigateCollection(extracted, { type: "back" });
  expect(sleeve).toEqual(focused);
  const shelf = navigateCollection(sleeve, { type: "back" });
  expect(shelf).toEqual({ ...initialView, index: 2 });
  expect(navigateCollection(extracted, { type: "shelf" })).toEqual(shelf);
});

it("puts the record away when navigating to another album", () => {
  const focused = navigateCollection(initialView, { type: "select", index: 0 });
  const extracted = navigateCollection(focused, { type: "toggle" });
  expect(navigateCollection(extracted, { type: "select", index: -1 })).toEqual({
    index: collection.length - 1,
    zoom: 1,
    reading: false,
    extracted: false,
    flipped: false,
    step: 0,
  });
});

it("only flips an extracted record and resets its side when put away or replaced", () => {
  const sleeve = navigateCollection(initialView, { type: "select", index: 1 });
  expect(navigateCollection(sleeve, { type: "flip" })).toEqual(sleeve);
  const front = navigateCollection(sleeve, { type: "toggle" });
  const back = navigateCollection(front, { type: "flip" });
  expect(back.flipped).toBe(true);
  expect(navigateCollection(back, { type: "flip" })).toEqual(front);
  expect(navigateCollection(back, { type: "back" })).toEqual(sleeve);
  expect(navigateCollection(back, { type: "toggle" })).toEqual(sleeve);
  expect(navigateCollection(back, { type: "select", index: 2 })).toEqual({ ...sleeve, index: 2 });
});

it("uses the arrows to switch albums on the shelf and sections on the turntable", () => {
  const sleeve = navigateCollection(initialView, { type: "advance", direction: -1 });
  expect(sleeve).toEqual({ ...initialView, zoom: 1, index: collection.length - 1 });
  const record = navigateCollection(sleeve, { type: "toggle" });
  const reverse = navigateCollection(record, { type: "flip" });
  const previous = navigateCollection(reverse, { type: "advance", direction: -1 });
  expect(previous).toEqual({ ...reverse, step: -1 });
  expect(navigateCollection(previous, { type: "advance", direction: 1 })).toEqual(reverse);
});

it("snaps a freely rotated record to the closest of three sectors in either direction", () => {
  expect([-3.9, -1, -0.4, 0, 0.6, 1.6, 3, 7].map(sectorIndex)).toEqual([2, 2, 0, 0, 1, 2, 0, 1]);
  const sleeve = navigateCollection(initialView, { type: "select", index: 1 });
  expect(navigateCollection(sleeve, { type: "spin", step: 1 })).toBe(sleeve);
  const front = navigateCollection(sleeve, { type: "toggle" });
  const rotated = navigateCollection(front, { type: "spin", step: 4 });
  expect(rotated.step).toBe(4);
  expect(navigateCollection(rotated, { type: "flip" }).step).toBe(0);
  expect(navigateCollection(rotated, { type: "back" })).toEqual(sleeve);
  expect(navigateCollection(rotated, { type: "select", index: 3 }).step).toBe(0);
});

it("reads the aligned section and zooms back out before returning to the sleeve", () => {
  const sleeve = navigateCollection(initialView, { type: "select", index: 3 });
  expect(navigateCollection(sleeve, { type: "read" })).toBe(sleeve);
  const record = navigateCollection(sleeve, { type: "toggle" });
  const reverse = navigateCollection(record, { type: "flip" });
  const reading = navigateCollection({ ...reverse, step: 0.8 }, { type: "read" });
  expect(reading).toEqual({ ...reverse, step: 1, reading: true });
  expect(navigateCollection(reading, { type: "spin", step: 2 })).toBe(reading);
  const next = navigateCollection(reading, { type: "advance", direction: 1 });
  expect(next).toEqual({ ...reading, step: 2 });
  const overview = navigateCollection(next, { type: "back" });
  expect(overview).toEqual({ ...reverse, step: 2 });
  expect(navigateCollection(next, { type: "read" })).toEqual(overview);
  expect(navigateCollection(overview, { type: "back" })).toEqual(sleeve);
  expect(navigateCollection(next, { type: "flip" })).toEqual(record);
  expect(navigateCollection(next, { type: "toggle" })).toEqual(sleeve);
  expect(navigateCollection(next, { type: "select", index: 0 }).reading).toBe(false);
  expect(navigateCollection(next, { type: "shelf" }).reading).toBe(false);
});

it("stops at the shelf before opening a record", () => {
  expect(navigation("ArrowDown", false, 0)).toBe("shelf");
  expect(navigation("ArrowDown", true, 0)).toBe("record");
});
it("backs out one step at a time, including during a partial zoom", () => {
  for (const key of ["ArrowUp", "Escape"]) {
    expect(navigation(key, true, 1)).toBe("shelf");
    expect(navigation(key, true, 0.3)).toBe("shelf");
    expect(navigation(key, true, 0)).toBe("home");
  }
  expect(navigation("Home", true, 1)).toBe("home");
});

it("starts zooming immediately when continuous scrolling reaches the shelf", () => {
  expect(zoomDelta(60, 120, 0)).toBe(0);
  expect(zoomDelta(60, 60, 0)).toBe(0);
  expect(zoomDelta(60, 0, 0)).toBeCloseTo(60 / 450);
});
it("only applies the part of a wheel step that crosses the shelf to the zoom", () => {
  expect(zoomDelta(120, 30, 0)).toBeCloseTo(90 / 450);
});
it("zooms out before letting upward scroll return to the hero", () => {
  expect(zoomDelta(-90, 0, 0.6)).toBeCloseTo(-0.2);
  expect(zoomDelta(-90, 0, 0)).toBe(0);
});

it("takes the shortest rotation to each named section on either side", () => {
  const sleeve = navigateCollection(initialView, { type: "select", index: 0 });
  expect(navigateCollection(sleeve, { type: "section", index: 2 })).toBe(sleeve);
  const record = navigateCollection(sleeve, { type: "toggle" });
  for (const flipped of [false, true]) {
    for (const reading of [false, true]) {
      for (const step of [-4, -1, 0, 1, 2, 6]) {
        const view = { ...record, flipped, reading, step };
        for (const index of [0, 1, 2]) {
          const next = navigateCollection(view, { type: "section", index });
          expect(sectorIndex(next.step)).toBe(index);
          expect(Math.abs(next.step - step)).toBeLessThanOrEqual(1);
          expect(next).toEqual({ ...view, step: next.step });
        }
      }
    }
  }
});
