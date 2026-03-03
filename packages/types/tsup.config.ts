// packages/types/tsup.config.ts

import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  dts: {
    resolve: true, // Ensure all dependencies are resolved
  },
  format: ["cjs", "esm"],
  clean: true,
  tsconfig: "tsconfig.json", // Explicitly point to tsconfig
  sourcemap: true,
});