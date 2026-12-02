import { defineConfig } from "tsdown";

export const config = defineConfig({
  entry: {
    index: "src/index.ts",
    "oxlint/types": "src/presets/oxlint/types.ts",
    "oxlint/naming": "src/presets/oxlint/naming.ts",
    "oxlint/maintaining": "src/presets/oxlint/maintaining.ts",
    "oxlint/meta": "src/presets/oxlint/meta.ts",
    "oxlint/components": "src/presets/oxlint/components.ts",
    "oxlint/models": "src/presets/oxlint/models.ts",
    "oxlint/design-system": "src/presets/oxlint/design-system.ts",
    "eslint/types": "src/presets/eslint/types.ts",
    "eslint/naming": "src/presets/eslint/naming.ts",
    "eslint/maintaining": "src/presets/eslint/maintaining.ts",
    "eslint/meta": "src/presets/eslint/meta.ts",
    "eslint/components": "src/presets/eslint/components.ts",
    "eslint/models": "src/presets/eslint/models.ts",
    "eslint/design-system": "src/presets/eslint/design-system.ts",
  },
  format: "esm",
  dts: true,
  clean: true,
});

export default config;
