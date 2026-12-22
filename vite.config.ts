import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  lint: {
    plugins: ["typescript", "react", "react-perf"],
    rules: {
      "typescript/no-explicit-any": "error",
      "react/rules-of-hooks": "error",
      "react/exhaustive-deps": "error",
    },
  },
});
