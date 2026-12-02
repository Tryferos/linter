# `tstr/file-kind-placement`

Require exported components, hooks, functions and plain values to live in the folder of their kind.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

When every hook is in `hooks/` and every helper in `lib/`, you know where to look and where to put the next one. One helper exported from a component file is enough to break that.

## ❌ Incorrect

```tsx
// src/components/Card.tsx
export function Card() {}
export function formatPrice() {}

// src/data/prices.ts
export const usePrices = () => {};
```

## ✅ Correct

```tsx
// src/components/Card.tsx
export function Card() {}

// src/lib/format-price.ts
export function formatPrice() {}

// src/hooks/usePrices.ts
export const usePrices = () => {};
```

## Options

```ts
{
  sourceRoot?: string; // default: "src"
  folders?: {
    components?: string; // default: "components"
    hooks?: string;      // default: "hooks"
    lib?: string;        // default: "lib"
    data?: string;       // default: "data"
  };
}
```

The kind comes from the name: `useX` is a hook, `PascalCase` a component, any other function belongs in `lib`. Plain values may be exported from any of the folders. Files in the components folder must be `.tsx`. The closest kind folder decides, and files in no kind folder are not checked.

`sourceRoot` is relative to the directory the linter runs in. Files outside it, and `.test`, `.spec` and `.stories` files, are never checked.

```ts
"tstr/file-kind-placement": ["error", { folders: { lib: "utils", data: "constants" } }]
```
