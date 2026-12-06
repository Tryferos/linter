# `tstr/kind-file-names`

Require the files in each kind folder, such as `models/`, to follow its name pattern.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

When every model is `*.model.ts` and every hook `use-*.ts`, a file's name says what it holds, and search finds every file of a kind. Without a check, each new file picks its own style.

Without `kindFiles` it reports nothing.

## ❌ Incorrect

```ts
// src/features/cart/models/CartItem.ts
// src/features/cart/hooks/useCart.ts
```

## ✅ Correct

```ts
// src/features/cart/models/cart-item.model.ts
// src/features/cart/hooks/use-cart.ts
```

## Options

```ts
{
  sourceRoot?: string;                   // default: "src"
  kindFiles?: { [kind: string]: string[] }; // name patterns per kind folder
  ignoredFolders?: string[];             // default: ["components/ui"]
}
```

A file is checked against the closest folder above it that `kindFiles` names, so files in concern folders like `components/header/` follow the `components` patterns too. Files in no kind folder, in `ignoredFolders`, and `.test`, `.spec` and `.stories` files are not checked.

| Placeholder | Matches |
| ----------- | ------- |
| `{kebab-case}` | `cart-item` |
| `{PascalCase}` | `CartItem` |
| `{camelCase}` | `cartItem` |
| `{folder-name}` | the file's folder, like `home.tab` in `home.tab/home.tab.tsx` |
| `{a,b}` | `a` or `b` |
| `*` | anything |

```ts
"tstr/kind-file-names": ["error", {
  kindFiles: {
    components: ["{PascalCase}.tsx", "{PascalCase}.shared.tsx"],
    hooks: ["use-{kebab-case}.{ts,tsx}"],
    models: ["{kebab-case}.model.ts"],
    data: ["{kebab-case}.{kebab-case}.ts"],
  },
}]
```

With the presets, set `kindFiles` in the layout.
