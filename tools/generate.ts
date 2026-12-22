import { writeFileSync } from "node:fs";
import { Effect } from "effect";
import { validateCatalog } from "./catalog.ts";
const catalog = Effect.runSync(validateCatalog("content"));
writeFileSync("src/catalog.gen.json", JSON.stringify(catalog, null, 2) + "\n");
