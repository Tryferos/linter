# @tstr/linter

Opinionated lint rules for TypeScript codebases. One plugin runs in both **oxlint** (as a JS plugin) and **ESLint**.

## Install

```sh
bun add -d @tstr/linter oxlint
# or: npm i -D @tstr/linter oxlint
```

## oxlint

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";

export default defineConfig({
  jsPlugins: ["@tstr/linter"],
  rules: {
    "tstr/no-utility-types": "error",
    "tstr/root-config-without-rules": "error",
  },
});
```

## ESLint

```ts
// eslint.config.ts
import tstr from "@tstr/linter";
import tseslint from "typescript-eslint";

export default [
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { parser: tseslint.parser },
    plugins: { tstr },
    rules: {
      "tstr/no-utility-types": "error",
      "tstr/root-config-without-rules": "error",
    },
  },
];
```

## Rules

| Rule | Description | oxlint | ESLint |
| ---- | ----------- | :----: | :----: |
| [`no-utility-types`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-utility-types/no-utility-types.md) | Disallow TypeScript utility types; declare explicit types | ✅ | ✅ |
| [`root-config-without-rules`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/root-config-without-rules/root-config-without-rules.md) | Disallow inline rules in the root lint config; extend intent-named files | ✅ | ✅ |

## Requirements

Node ≥ 22, ESM only. oxlint ≥ 1.96 or ESLint 9/10.
