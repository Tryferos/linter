# `tstr/no-barrel-file`

Disallow files that only re-export other modules, except the entries of isolated modules such as features.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A barrel hides where its exports live, so "go to definition" lands on a list of re-exports and an import can't tell which file it depends on. Importing one name loads every module the barrel lists, which slows down tests, dev servers and bundles, and two barrels that list each other's folders easily form an import cycle.

## ❌ Incorrect

```ts
// src/components/index.ts
export * from "./Card";
export { Row } from "./Row";

// src/app/page.tsx
import { Card } from "@/components";
```

## ✅ Correct

```ts
// src/app/page.tsx
import { Card } from "@/components/Card";

// src/features/home/index.ts — the entry of an isolated module
export { HomeScreen } from "./HomeScreen";
```

A file is a barrel when it has at least one re-export and nothing but imports and re-exports: `export * from`, `export { name } from` and `export { importedName }`. The entry of a module in an isolated layer of [`module-boundaries`](../module-boundaries/module-boundaries.md), or of one of its submodules, is allowed, since it is the module's public API. So are the `index` file of the source root, which is the entry of a package, and config files like `postcss.config.js`.

## Options

```ts
{
  sourceRoot?: string; // default: "src"
  layers?: Layer[];    // default: the layers of module-boundaries
}
```

The `structure` preset passes the same `sourceRoot` and `layers` as to `module-boundaries`.

```ts
"tstr/no-barrel-file": ["error", { layers: [{ name: "domains", paths: ["domains/*"], isolated: true, entries: ["public"] }] }]
```
