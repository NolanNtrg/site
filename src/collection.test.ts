import { levels } from "./shelves";
import { expect, it } from "vite-plus/test";
import { clamp, wrap, collection, navigation, zoomDelta } from "./collection";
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
