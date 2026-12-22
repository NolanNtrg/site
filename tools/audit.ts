import { readFileSync, globSync } from "node:fs";
import { compare, inspect } from "./guardrails.ts";
const files = globSync(["*.{ts,tsx,js,mjs}", "{tools,src}/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"], {
  exclude: ["src/routeTree.gen.ts"],
});
compare(
  files.flatMap((file) => inspect(file, readFileSync(file, "utf8"))),
  JSON.parse(readFileSync("tools/exceptions.json", "utf8")),
);
console.log("Checked suppression register against " + files.length + " files.");
