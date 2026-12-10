# `tstr/type-placement`

Require types to live in files of a `types/` folder, except one props type per component in component files.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

When every type is in `types/`, you know where to find a shape and where to declare the next one. Types scattered across hooks, helpers and data files are found only by searching, and get declared twice.

## ❌ Incorrect

```tsx
// src/lib/trip.ts
export type Trip = { id: string };

// src/components/Card.tsx
type Size = "sm" | "lg";
type Props = { size: Size };
export function Card({ size }: Props) {}

// src/types/trip.ts
export type Trip = { id: string };
export const emptyTrip: Trip = { id: "" };
```

## ✅ Correct

```tsx
// src/types/trip.ts
export type Trip = { id: string };

// src/types/size.ts
export type Size = "sm" | "lg";

// src/components/Card.tsx
import type { Size } from "../types/size";

type Props = { size: Size };
export function Card({ size }: Props) {}
```

## Options

```ts
{
  sourceRoot?: string;       // default: "src"
  folder?: string;           // default: "types"
  ignoredFolders?: string[]; // default: ["components/ui"]
}
```

Every `type` and `interface` outside a `types/` folder is reported, including those inside functions, except a type read from a value declared at the top of the same file, like `typeof Trip.Type`, `(typeof zones)[number]` or `z.infer<typeof Trip>`. Such a type keeps its schema next to it. In a `.tsx` file, a type is allowed when a component (a PascalCase function) annotates its first parameter with it, so each component keeps its props type next to it. Files in a `types/` folder hold only imports, types and type re-exports. Any folder named `types` counts, so features can keep their own.

`.d.ts` files, declarations inside `declare module` blocks, `.test`, `.spec` and `.stories` files, and files outside `sourceRoot` are never checked.
