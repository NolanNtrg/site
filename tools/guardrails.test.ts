import { expect, test } from "vite-plus/test";
import { inspect, compare } from "./guardrails.ts";

test("directives count only in comments and every occurrence needs review", () => {
  const file = "src/example.ts";
  const found = inspect(
    file,
    'const sample = "// @ts-ignore"\n// @ts-ignore\n/* oxlint-disable no-console */',
  );
  expect(found).toHaveLength(2);
  expect(() => compare(found, [])).toThrow("Unregistered");
  const allowed = found.map((item) => ({
    ...item,
    reason: "Upstream types",
    owner: "test",
    removeWhen: "Upstream fix",
  }));
  compare(found, allowed);
  expect(() => compare([], allowed)).toThrow("Obsolete");
  expect(() => compare([...found, ...found], allowed)).toThrow("Unregistered");
});
