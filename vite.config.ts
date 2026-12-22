import netlify from "@netlify/vite-plugin-tanstack-start";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import lint from "./oxlint.config.ts";

export default defineConfig(({ mode, command }) => ({
  lint,
  fmt: {
    ignorePatterns: ["**/*.gen.*", "pnpm-lock.yaml", ".netlify/**", "dist/**", "content/**"],
  },
  plugins: mode === "test" ? [] : [tanstackStart(), react(), command === "build" && netlify()],
  test: { include: ["tools/**/*.test.ts", "src/**/*.test.ts"] },
}));
