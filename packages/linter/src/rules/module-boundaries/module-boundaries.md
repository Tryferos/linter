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

The most specific path decides a file's layer, so `components/ui/button.tsx` is in `ui`, not `components`. In an isolated layer each `*` match is a module: `features/home` and `features/article` can't import each other, and the layers above import them only through their entry (`features/home` or `features/home/index`). Inside a module, any file may import any other.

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
    entries?: string[];   // default: ["index"]
    entryExports?: string[]; // names an isolated module's entry may export; `{Module}` is the folder in PascalCase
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

With `entryExports: ["{Module}Screen"]`, `features/site-layout/index.tsx` may export only `SiteLayoutScreen`. Type exports are allowed.
