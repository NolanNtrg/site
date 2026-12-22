import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vite-plus/test";
import { hash, loadCatalog } from "./catalog.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "site-"));
  roots.push(root);
  const dir = join(root, "bio", "v1");
  mkdirSync(dir, { recursive: true });
  const copy = (locale: string) =>
    "---\nid: bio\nkind: profile\nlocale: " +
    locale +
    "\ntitle: Nolan\nsummary: Test\n---\n" +
    locale;
  function release(en = copy("en"), fr = copy("fr")) {
    writeFileSync(join(dir, "en.md"), en);
    writeFileSync(join(dir, "fr.md"), fr);
    writeFileSync(
      join(root, "releases.json"),
      JSON.stringify([{ id: "bio", revision: "v1", en: hash(en), fr: hash(fr) }]),
    );
  }
  release();
  return { root, dir, release, copy };
}
test("a draft stays out of both builds until its pair is selected", () => {
  const { root, dir } = fixture();
  const initial = loadCatalog(root);
  expect(initial.fr[0]?.body).toBe("fr");
  mkdirSync(join(root, "bio", "v2"));
  writeFileSync(join(root, "bio", "v2", "fr.md"), "unpublished");
  expect(loadCatalog(root)).toEqual(initial);
  writeFileSync(join(dir, "fr.md"), "changed");
  expect(() => loadCatalog(root)).toThrow("Stale release");
});
test("missing translation blocks promotion", () => {
  const { root, dir } = fixture();
  rmSync(join(dir, "fr.md"));
  expect(() => loadCatalog(root)).toThrow("fr.md");
});
test("valid digests cannot hide bad metadata or broken references", () => {
  const { root, release, copy } = fixture();
  release(copy("fr"));
  expect(() => loadCatalog(root)).toThrow("Wrong id or locale");
  release(copy("en").replace("title: Nolan", "title: ''"));
  expect(() => loadCatalog(root)).toThrow("title");
  const record = (locale: string) =>
    copy(locale).replace(
      "kind: profile",
      "kind: record\nartist: Test\nalbum: Test\nedition: Original\ntarget: absent",
    );
  release(record("en"), record("fr"));
  expect(() => loadCatalog(root)).toThrow("target absent");
});

test("promote a reviewed pair, preserve unchanged English and roll back", () => {
  const { root, dir, copy } = fixture();
  const v1 = join(root, "releases.json");
  const original = { id: "bio", revision: "v1", en: hash(copy("en")), fr: hash(copy("fr")) };
  const revised = { ...original, revision: "v2", fr: hash(copy("fr") + " updated") };
  mkdirSync(join(dir, "..", "v2"));
  for (const lang of ["en", "fr"])
    writeFileSync(
      join(root, "bio", "v2", lang + ".md"),
      copy(lang) + (lang === "fr" ? " updated" : ""),
    );
  writeFileSync(v1, JSON.stringify([revised]));
  expect(loadCatalog(root).en[0]?.body).toBe("en");
  expect(loadCatalog(root).fr[0]?.body).toBe("fr updated");
  writeFileSync(v1, JSON.stringify([original]));
  expect(loadCatalog(root).fr[0]?.body).toBe("fr");
});
