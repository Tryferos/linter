import { defineConfig } from "tsdown";

export const config = defineConfig({
  entry: {
    index: "src/index.ts",
    "oxlint/tstr": "src/presets/oxlint/tstr.ts",
    "oxlint/design-system": "src/presets/oxlint/design-system.ts",
    "eslint/tstr": "src/presets/eslint/tstr.ts",
    "eslint/design-system": "src/presets/eslint/design-system.ts",
  },
  format: "esm",
  dts: true,
  clean: true,
});

export default config;
