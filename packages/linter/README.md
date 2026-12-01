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
| [`no-enum`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-enum/no-enum.md) | Disallow TypeScript enums; use `as const` objects or unions | ✅ | ✅ |
| [`no-literal-duration`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-duration/no-literal-duration.md) | Disallow numeric duration literals; use shared named durations | ✅ | ✅ |
| [`no-literal-http-status`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-http-status/no-literal-http-status.md) | Disallow numeric HTTP status literals; use shared named constants | ✅ | ✅ |
| [`no-process-env`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-process-env/no-process-env.md) | Disallow `process.env` / `import.meta.env` outside the environment module | ✅ | ✅ |
| [`no-raw-fetch`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-raw-fetch/no-raw-fetch.md) | Disallow global `fetch` outside the API client module | ✅ | ✅ |
| [`no-type-casts`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-type-casts/no-type-casts.md) | Disallow `as` / `<T>` type assertions | ✅ | ✅ |
| [`no-utility-types`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-utility-types/no-utility-types.md) | Disallow TypeScript utility types; declare explicit types | ✅ | ✅ |
| [`root-config-without-rules`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/root-config-without-rules/root-config-without-rules.md) | Disallow inline rules in the root lint config; extend intent-named files | ✅ | ✅ |

## Requirements

Node ≥ 22, ESM only. oxlint ≥ 1.96 or ESLint 9/10.
