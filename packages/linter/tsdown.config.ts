import { defineConfig } from "tsdown";

export const config = defineConfig({
  entry: {
    index: "src/index.ts",
    "oxlint/tstr": "src/presets/oxlint/tstr.ts",
    "eslint/tstr": "src/presets/eslint/tstr.ts",
  },
  format: "esm",
  dts: true,
  clean: true,
});

export default config;
