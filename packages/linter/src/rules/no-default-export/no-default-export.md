# `tstr/no-default-export`

Disallow default exports, except in files a framework or tool loads by their default export.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A default export has no name of its own, so each importer picks one: `Button` in one file, `Btn` in the next. Searching for a component misses half of its uses, renaming it leaves the old names behind, and editors can't suggest the import. A named export has the same name everywhere.

## ❌ Incorrect

```ts
// src/components/Button.tsx
export default function Button() {}

// src/lib/format.ts
const format = (value: number) => String(value);
export { format as default };
```

## ✅ Correct

```ts
// src/components/Button.tsx
export function Button() {}

// src/app/page.tsx — with framework: "next"
export default function Page() {}
```

`export default`, `export { name as default }` and `export { default } from` are reported. Importing a default export, or re-exporting it under a name, is allowed.

These files may always have a default export: config files (`*.config.ts`, `.js`, `.mjs`, …), Storybook stories and `.storybook/`, declaration files (`.d.ts`), and Convex's `convex/schema.ts`, `convex/http.ts` and `convex/crons.ts`. With `framework: "next"`, so are the Next.js files under `app/` that it loads by their default export (`page`, `layout`, `template`, `loading`, `error`, `global-error`, `not-found`, `default`, `opengraph-image`, `twitter-image`, `icon`, `apple-icon`, `sitemap`, `robots`, `manifest`), and every file under `pages/`. `route.ts`, `middleware.ts` and `instrumentation.ts` use named exports, so they are checked.

`React.lazy` needs a default export, which `lazy(() => import("./Chart").then((module) => ({ default: module.Chart })))` provides without one.

## Options

```ts
{
  allowedFiles?: string[]; // globs relative to where the linter runs; replace the defaults
  framework?: "next";
}
```

The `structure` preset takes `framework` from the layout, and `tstr()` sets it to `"next"` when the project depends on `next`.

```ts
"tstr/no-default-export": ["error", { allowedFiles: ["**/*.config.ts", "src/routes/**"] }]
```
