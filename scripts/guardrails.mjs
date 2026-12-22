import { readFileSync, readdirSync, statSync } from "node:fs";
if (statSync("AGENTS.md").size > 1500) throw Error("AGENTS.md dépasse le budget de 1500 octets");
for (const file of readdirSync("src", { recursive: true })) {
  if (!/\.[jt]sx?$/.test(file)) continue;
  if (
    /@ts-(ignore|nocheck|expect-error)|(?:oxlint|eslint|fallow)-disable|fallow-ignore|\b(?:TODO|FIXME)\b/.test(
      readFileSync("src/" + file, "utf8"),
    )
  )
    throw Error("Directive ou dette interdite dans " + file);
}
