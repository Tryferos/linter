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
    "oxlint/strict-types": "src/presets/oxlint/strict-types.ts",
    "oxlint/explicit-behavior": "src/presets/oxlint/explicit-behavior.ts",
    "oxlint/modern-syntax": "src/presets/oxlint/modern-syntax.ts",
    "oxlint/modular-code": "src/presets/oxlint/modular-code.ts",
    "oxlint/named-values": "src/presets/oxlint/named-values.ts",
    "oxlint/react-compiler": "src/presets/oxlint/react-compiler.ts",
    "eslint/types": "src/presets/eslint/types.ts",
    "eslint/naming": "src/presets/eslint/naming.ts",
    "eslint/maintaining": "src/presets/eslint/maintaining.ts",
    "eslint/meta": "src/presets/eslint/meta.ts",
    "eslint/components": "src/presets/eslint/components.ts",
    "eslint/models": "src/presets/eslint/models.ts",
    "eslint/design-system": "src/presets/eslint/design-system.ts",
    "eslint/strict-types": "src/presets/eslint/strict-types.ts",
    "eslint/explicit-behavior": "src/presets/eslint/explicit-behavior.ts",
    "eslint/modern-syntax": "src/presets/eslint/modern-syntax.ts",
    "eslint/modular-code": "src/presets/eslint/modular-code.ts",
    "eslint/named-values": "src/presets/eslint/named-values.ts",
    "eslint/react-compiler": "src/presets/eslint/react-compiler.ts",
  },
  format: "esm",
  dts: true,
  clean: true,
});

export default config;
