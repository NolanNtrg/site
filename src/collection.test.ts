import { levels } from "./shelves";
import { expect, it } from "vite-plus/test";
import { clamp, wrap, collection } from "./collection";
it("navigue en boucle dans les deux sens", () => {
  expect(wrap(-1)).toBe(collection.length - 1);
  expect(wrap(collection.length)).toBe(0);
  expect(wrap(3)).toBe(3);
});
it("borne le zoom sans perdre les étapes intermédiaires", () => {
  expect([-1, 0, 0.5, 1, 2].map(clamp)).toEqual([0, 0, 0.5, 1, 1]);
});

it("répartit les dix pochettes sur les deux murs, de haut en bas", () => {
  expect(levels.flatMap((level) => level.slots)).toHaveLength(collection.length);
  expect(levels.map(({ slots }) => slots.map((slot) => slot.wall))).toEqual([
    ["left", "back", "back"],
    ["left", "back", "back"],
    ["left", "back", "back", "back"],
  ]);
  expect(levels[0].length).toBeLessThan(levels[1].length);
  expect(levels[1].length).toBeLessThan(levels[2].length);
});
