import { expect, it } from "vite-plus/test";
import { initialView, navigateCollection } from "./collection";
import { advanceRecord } from "./scene";

it("returns either side directly to the sleeve and resets only once hidden", () => {
  for (const turn of [1, 0]) {
    const view = { ...initialView, zoom: 1, extracted: true, flipped: !!turn, step: 1 };
    for (const type of ["toggle", "back"] as const) {
      const sleeve = navigateCollection(view, { type });
      const leaving = advanceRecord({ pull: 1, turn, spin: 1 }, sleeve, 47);
      expect(leaving).toEqual({ pull: 0.98, turn, spin: 1 });
      const stored = advanceRecord(leaving, sleeve, 2350);
      expect(stored).toEqual({ pull: 0, turn: 0, spin: 0 });
      const next = navigateCollection(sleeve, { type: "toggle" });
      expect(advanceRecord(stored, next, 2350)).toEqual({ pull: 1, turn: 0, spin: 0 });
    }
  }
});

it("settles an interrupted flip on the visible side and skips motion when requested", () => {
  const sleeve = { ...initialView, zoom: 1 };
  const raised = { pull: 1, turn: 0.95, spin: 0 };
  const flat = advanceRecord(raised, sleeve, 80);
  expect(flat.turn).toBe(1);
  expect(advanceRecord(flat, sleeve, 80).pull).toBeLessThan(1);
  expect(advanceRecord(raised, sleeve, Infinity)).toEqual({ pull: 0, turn: 0, spin: 0 });
});
