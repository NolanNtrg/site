import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { Data, Effect, Schema as S } from "effect";
import { parse } from "yaml";

const text = S.NonEmptyString.check(S.isTrimmed());
const key = text.check(S.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/));
const digest = text.check(S.isPattern(/^[a-f0-9]{64}$/));
const manifest = S.Array(S.Struct({ id: key, revision: key, en: digest, fr: digest }));
const common = { id: key, locale: S.Literals(["en", "fr"]), title: text, summary: text };
const sides = { sideA: text, sideB: text };
const metadata = S.Union([
  S.Struct({ ...common, kind: S.Literal("project"), ...sides, status: key, contribution: text }),
  S.Struct({
    ...common,
    kind: S.Literal("record"),
    artist: text,
    album: text,
    edition: text,
    target: S.optionalKey(key),
  }),
  S.Struct({ ...common, kind: S.Literal("series"), ...sides, articles: S.Array(key) }),
  S.Struct({
    ...common,
    kind: S.Literal("article"),
    date: text.check(S.isPattern(/^\d{4}-\d{2}-\d{2}$/)),
    series: S.optionalKey(key),
  }),
  S.Struct({ ...common, kind: S.Literal("profile") }),
]);
type Entry = typeof metadata.Type & { body: string };
const strict = { onExcessProperty: "error" } as const;
export const hash = (source: string) => createHash("sha256").update(source).digest("hex");

function readEntry(
  root: string,
  release: (typeof manifest.Type)[number],
  locale: "en" | "fr",
): Entry {
  const path = resolve(root, release.id, release.revision, locale + ".md");
  try {
    if (realpathSync(path) !== path) throw new Error("Unexpected symbolic link");
    const raw = readFileSync(path, "utf8");
    if (hash(raw) !== release[locale]) throw new Error("Stale release digest");
    const match = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]+)$/.exec(raw);
    if (!match?.[1] || !match[2]?.trim())
      throw new Error("Expected YAML front matter and Markdown body");
    const meta = S.decodeUnknownSync(metadata, strict)(parse(match[1]));
    if (meta.id !== release.id || meta.locale !== locale) throw new Error("Wrong id or locale");
    return { ...meta, body: match[2].trim() };
  } catch (error) {
    throw new Error(path + " — " + String(error), { cause: error });
  }
}

function facts(entry: Entry) {
  switch (entry.kind) {
    case "project":
      return [entry.kind, entry.status];
    case "record":
      return [entry.kind, entry.artist, entry.album, entry.target];
    case "series":
      return [entry.kind, ...entry.articles];
    case "article":
      return [entry.kind, entry.date, entry.series];
    case "profile":
      return [entry.kind];
  }
}
function checkSeries(entry: Entry, byId: Map<string, Entry>) {
  if (entry.kind === "series") {
    const ids = new Set(entry.articles);
    if (ids.size !== entry.articles.length) throw new Error(entry.id + " duplicate article");
    for (const id of ids) {
      const article = byId.get(id);
      if (article?.kind !== "article" || article.series !== entry.id)
        throw new Error(entry.id + " invalid article " + id);
    }
  }
}
function checkArticle(entry: Entry, byId: Map<string, Entry>) {
  if (entry.kind === "article" && entry.series) {
    const series = byId.get(entry.series);
    if (series?.kind !== "series" || !series.articles.includes(entry.id))
      throw new Error(entry.id + " invalid series " + entry.series);
  }
}
function needsRecord(entry: Entry) {
  return entry.kind === "project" || entry.kind === "series";
}
function checkLinks(entries: Entry[]) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const linked = new Set<string>();
  for (const entry of entries) {
    if (entry.kind === "record" && entry.target) {
      const target = byId.get(entry.target);
      if (!target || !needsRecord(target) || linked.has(target.id))
        throw new Error(entry.id + " invalid or duplicate target " + entry.target);
      linked.add(target.id);
    }
    checkSeries(entry, byId);
    checkArticle(entry, byId);
  }
  for (const entry of entries.filter(needsRecord))
    if (!linked.has(entry.id)) throw new Error(entry.id + " needs a record");
}

export function loadCatalog(directory: string) {
  const root = realpathSync(directory);
  const releases = S.decodeUnknownSync(
    manifest,
    strict,
  )(JSON.parse(readFileSync(resolve(root, "releases.json"), "utf8")));
  const catalog: { en: Entry[]; fr: Entry[] } = { en: [], fr: [] };
  const ids = new Set<string>();
  for (const release of releases) {
    if (ids.has(release.id)) throw new Error("Duplicate id " + release.id);
    ids.add(release.id);
    const en = readEntry(root, release, "en");
    const fr = readEntry(root, release, "fr");
    if (JSON.stringify(facts(en)) !== JSON.stringify(facts(fr)))
      throw new Error(release.id + " inconsistent localized metadata");
    catalog.en.push(en);
    catalog.fr.push(fr);
  }
  checkLinks(catalog.en);
  return catalog;
}
class CatalogError extends Data.TaggedError("CatalogError")<{ message: string; cause: unknown }> {}
export const validateCatalog = (directory: string) =>
  Effect.try({
    try: () => loadCatalog(directory),
    catch: (cause) =>
      new CatalogError({ message: "Catalog validation failed: " + String(cause), cause }),
  });
