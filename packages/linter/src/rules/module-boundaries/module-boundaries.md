# `tstr/module-boundaries`

Require each layer to import only itself and the layers below it, and isolated modules, such as features, to be imported only through their entry.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

When shared code imports a feature, or one feature reaches into another, nothing can change without breaking something else. Layers make the direction of every import predictable: routes build on features, features build on shared components, and shared code builds on nothing above it.

## ❌ Incorrect

```ts
// src/lib/format.ts — shared code imports a component
import { Card } from "@/components/Card";

// src/features/home/components/Hero.tsx — a feature imports another feature
import { Tag } from "@/features/article/components/Tag";

// src/app/page.tsx — a route reaches past the feature's entry
import { Hero } from "@/features/home/components/Hero";
```

## ✅ Correct

```ts
// src/features/home/components/Hero.tsx
import { Card } from "@/components/Card";

// src/app/page.tsx
import { HomeScreen } from "@/features/home";
```

## Default layers

From the bottom up. A layer imports itself and every layer above it in this list:

| Layer | Paths | Isolated |
| ----- | ----- | :------: |
| `shared` | `data`, `hooks`, `lib`, `models`, `types`, `utils` | |
| `ui` | `components/ui` | |
| `components` | `components` | |
| `features` | `features/*` | ✅ |
| `app` | `app`, `pages` | |

The most specific path decides a file's layer, so `components/ui/button.tsx` is in `ui`, not `components`. In an isolated layer each `*` match is a module: `features/home` and `features/article` can't import each other, and the layers above import them only through their entry (`features/home` or `features/home/index`). Inside a module, any file may import any other. A module folder without an entry file is open to the layers above it; `requireEntry` reports the missing entry.

Only imports that resolve into `sourceRoot` are checked: relative paths and `aliases`. Packages and files outside it are skipped, and so are `.test`, `.spec` and `.stories` files.

## Options

```ts
{
  sourceRoot?: string;                    // default: "src"
  aliases?: { [prefix: string]: string }; // default: "@/" points to sourceRoot
  allowUnlayered?: boolean;               // default: true
  layers?: {
    name: string;
    paths: string[];      // folders or files relative to sourceRoot; `*` matches one folder
    isolated?: boolean;
    entries?: string[];   // default: ["index"]; globs like "actions/**" make a folder public
    entryExports?: string[]; // names an isolated module's entry may export; `{Module}` is the folder in PascalCase
    requireEntry?: boolean;  // report files of a module or submodule folder that has no entry
    submodules?: {
      paths: string[];             // paths inside a module that are modules of their own; `{name}` is the module's folder
      ancestor?: "any" | "entry" | "none";   // default: "any"
      descendant?: "any" | "entry" | "none"; // default: "entry"
      sibling?: "any" | "entry" | "none";    // default: "entry"
    };
  }[];
}
```

Set `allowUnlayered: false` to report files in `sourceRoot` that no layer covers, so a new top-level folder has to be placed in a layer.

```ts
"tstr/module-boundaries": ["error", {
  allowUnlayered: false,
  layers: [
    { name: "shared", paths: ["content", "data", "hooks", "lib", "models", "types"] },
    { name: "ui", paths: ["components/ui"] },
    { name: "components", paths: ["components"] },
    { name: "features", paths: ["features/*"], isolated: true, entryExports: ["{Module}Screen"] },
    { name: "app", paths: ["app", "mdx-components.tsx"] },
  ],
}]
```

With `requireEntry: true`, every file of `features/cart/` is reported until `features/cart/index.tsx` exists, so a module can't be imported only by its internals. A module that is a single file is its own entry.

With `entryExports: ["{Module}Screen"]`, `features/site-layout/index.tsx` may export only `SiteLayoutScreen`. Type exports are allowed.

## Submodules

A module can hold modules of its own, found by `submodules.paths`, relative to the module. `{name}` is the containing module's folder, so `{name}.*` finds `features/article/article.sidebar`, and `modules/*` finds `features/home/modules/search`. Each `*` matches one folder or file, and the paths apply again inside every submodule.

How a file imports another module of the same tree depends on how the two relate:

| Relationship | Example, from `article.sidebar` | Default |
| ------------ | ------------------------------- | ------- |
| `ancestor` | `features/article/lib/format` | `any`: children use what their parents own |
| `descendant` | `article.sidebar/article.sidebar.toc` | `entry`: only through the child's entry |
| `sibling` | `features/article/article.body` | `entry`: only through the entry of the branch |

`none` reports every import of that relationship. A file's own module is always open.

```ts
{ name: "features", paths: ["features/*"], isolated: true, submodules: { paths: ["{name}.*"] } }
```

```ts
// src/features/article/article.body/components/Code.tsx
import { format } from "../../lib/format";            // ✅ parent's internals
import { Toc } from "../../article.sidebar";          // ✅ sibling's entry
import { useToc } from "../../article.sidebar/hooks"; // ❌ sibling's internals
```

Outside the tree nothing changes: the rest of the code imports `features/article` only through its own entry, and `entryExports` applies only there.
