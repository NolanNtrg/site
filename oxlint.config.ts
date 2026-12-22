import { strict } from "@effect/tsgo/oxlint-presets";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [strict],
  options: { typeAware: true, typeCheck: true },
  plugins: ["typescript", "react", "jsx-a11y", "import"],
  ignorePatterns: ["**/*.gen.ts", "dist/**", ".netlify/**"],
  categories: { correctness: "error" },
  rules: {
    "typescript/no-explicit-any": "error",
    "typescript/no-floating-promises": "error",
    "typescript/no-non-null-assertion": "error",
    "import/no-cycle": "error",
    "react/rules-of-hooks": "error",
    "jsx-a11y/alt-text": "error",
    "jsx-a11y/click-events-have-key-events": "error",
  },
  overrides: [
    {
      files: ["src/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["node:*", "**/content/**", "**/tools/**"],
                message: "Use the generated public catalog.",
              },
            ],
          },
        ],
      },
    },
  ],
});
