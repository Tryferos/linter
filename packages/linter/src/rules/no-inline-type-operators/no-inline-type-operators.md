# `tstr/no-inline-type-operators`

Disallow conditional types (`A extends B ? C : D`) and mapped types (`{ [Key in Keys]: ... }`) in component files.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Type operators are small programs. They are reusable and have nothing to do with rendering, so they belong in a types file with a name, not between a component and its props.

## ❌ Incorrect

```tsx
// src/components/Table.tsx
type Columns<Row> = { [Key in keyof Row]: string };
type Cell<Value> = Value extends Date ? string : Value;
```

## ✅ Correct

```tsx
// src/types/table.types.ts
export type Columns<Row> = { [Key in keyof Row]: string };

// src/components/Table.tsx
import type { Columns } from "../types/table.types.ts";
```

This is not [`no-utility-types`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-utility-types/no-utility-types.md), which bans TypeScript's built-in helpers (`Pick`, `Omit`, ...) in every file.

## Options

```ts
{
  componentFolders?: string[]; // default: ["components"]
  ignoredFolders?: string[];   // default: ["components/ui"]
}
```

Only `.tsx` files inside a component folder are checked. An entry matches whole path segments, so `components` matches `src/components/Card.tsx` but not `src/my-components/Card.tsx`, and `ui/views` works too. Files in `ignoredFolders` are skipped; the default is shadcn's folder, whose generated code has its own conventions.

```ts
"tstr/no-inline-type-operators": ["error", { componentFolders: ["components", "views"] }]
```
