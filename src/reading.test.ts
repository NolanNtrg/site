import { expect, it } from "vite-plus/test";
import { paginate } from "./reading";

const length = (text: string) => text.length;

it("wraps to shorter inner grooves and starts each new page on the outer groove", () => {
  expect(paginate("one two three four five six", [8, 5], length)).toEqual([
    ["one two", "three"],
    ["four", "five"],
    ["six"],
  ]);
});

it("keeps the first line and each paragraph separate without adding an empty last page", () => {
  expect(paginate("Intro\nBody\n\nEnd", [20, 20, 20], length)).toEqual([["Intro", "Body", "End"]]);
});

it("preserves every character of a long word across multiple pages", () => {
  expect(paginate("abcdefghijkl", [4, 2], length)).toEqual([
    ["abcd", "ef"],
    ["ghij", "kl"],
  ]);
});
