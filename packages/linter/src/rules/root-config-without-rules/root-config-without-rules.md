# `tstr/root-config-without-rules`

Disallow inline rules in the root lint config (`oxlint.config.ts`, `eslint.config.ts`, ...). Group rules in intent-named files and pull them in with `extends`.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ (needs `oxlint.config.ts`; `.oxlintrc.json` is JSON and can't be linted) |
| ESLint | ✅ |
| Type-aware | No |

## Why

A root config with a growing `rules: {}` block turns into a junk drawer of one-off choices nobody remembers making. Putting rules in files named for their intent (`react-performance.ts`, `correctness.ts`) records *why* each rule exists, keeps related rules together, and makes the root config a short table of contents.

## ❌ Incorrect

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";

export default defineConfig({
  rules: {
    "no-console": "error",
    "react/no-array-index-key": "error",
  },
});
```

## ✅ Correct

```ts
// lint/react-performance.ts
import { defineConfig } from "oxlint";

export const reactPerformance = defineConfig({
  rules: { "react/no-array-index-key": "error" },
});
```

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { reactPerformance } from "./lint/react-performance.ts";
import { maintainability } from "./lint/maintainability.ts";

export default defineConfig({ extends: [reactPerformance, maintainability] });
```

Spreading rules from an intent file (`rules: { ...correctness.rules }`) and empty `rules: {}` are allowed. Any rule written directly in the root config is reported, including inside `overrides`.

## Options

```ts
{
  configFiles?: string[]; // basenames treated as root configs. default: oxlint.config.{ts,mts,js,mjs}, eslint.config.{ts,mts,js,mjs}
  bannedKeys?: string[];  // default: none. Top-level config keys to report, whatever their value
}
```

Use `bannedKeys` to move more than rules out of the root config:

```ts
"tstr/root-config-without-rules": ["error", { bannedKeys: ["overrides", "jsPlugins"] }]
```

```ts
// ❌ oxlint.config.ts
export default defineConfig({ extends: [correctness], overrides: [tests] });

// ✅ oxlint.config.ts
export default defineConfig({ extends: [correctness, tests] });
```

Keys are checked in config objects written directly in the default export: a plain object, `defineConfig(...)` arguments and flat config array elements. The same key nested deeper, such as inside `settings`, is not reported.
