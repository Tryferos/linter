# `tstr/no-import-cycle`

Disallow imports that lead back to the importing file.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

When two modules import each other, one of them runs before the other has finished, so a value it reads at the top level can still be `undefined`. Which one runs first depends on which file was imported first, so the bug comes and goes as unrelated imports change. A cycle also means neither file can be understood, tested or moved without the other.

## ❌ Incorrect

```ts
// src/lib/money.ts
import { total } from "@/features/cart";
export const format = (value: number) => `${value} €`;

// src/features/cart/total.ts
import { format } from "@/lib/money";
export const total = (items: Item[]) => format(sum(items));
```

## ✅ Correct

```ts
// src/lib/money.ts
export const format = (value: number) => `${value} €`;

// src/features/cart/total.ts
import { format } from "@/lib/money";
export const total = (items: Item[]) => format(sum(items));
```

The message lists the files of the cycle, such as `lib/money.ts → features/cart/index.ts → features/cart/total.ts → lib/money.ts`. Only imports that run code count: `import type`, `export type` and imports whose names are all `type` are skipped, and so is dynamic `import()`, which runs later. The other files are read from disk, so only files in `sourceRoot`, other than `.test`, `.spec` and `.stories` files, are part of a cycle.

## Options

```ts
{
  sourceRoot?: string;                    // default: "src"
  aliases?: { [prefix: string]: string }; // default: "@/" points to sourceRoot
}
```

The `structure` preset passes the layout's `sourceRoot` and `aliases`.

```ts
"tstr/no-import-cycle": ["error", { sourceRoot: "app", aliases: { "~/": "app" } }]
```
