# `tstr/no-hook-imports`

Disallow importing hooks into `lib` and `data` files, so plain code stays free of React and stores.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`lib` holds plain functions and `data` plain values: they can be called and tested anywhere, without React or app state. A hook or a store imported into them, even just to call `useTrip.getState()`, ties that code to the app's state and hides an input the function's parameters don't show. `module-boundaries` doesn't catch it, because a feature's `lib/` and the shared `hooks/` are in layers that may import each other.

## ❌ Incorrect

```ts
// src/features/landing/lib/globe-controller.ts
import { useTripMachine } from "@/hooks/use-trip-machine";

export function flyToTrip() {
  const { trip } = useTripMachine.getState();
}
```

## ✅ Correct

```ts
// src/features/landing/lib/globe-controller.ts
import type { Trip } from "@/types/trip";

export function flyToTrip(trip: Trip) {}

// src/features/landing/hooks/use-globe.ts
import { useTripMachine } from "@/hooks/use-trip-machine";
import { flyToTrip } from "../lib/globe-controller";
```

## Options

```ts
{
  sourceRoot?: string;                    // default: "src"
  aliases?: { [prefix: string]: string }; // default: "@/" points to sourceRoot
  folders?: {
    components?: string; // default: "components"
    hooks?: string;      // default: "hooks"
    lib?: string;        // default: "lib"
    data?: string;       // default: "data"
  };
}
```

The closest kind folder decides a file's kind, as in `file-kind-placement`, so `components/card/lib/format.ts` is `lib` and `lib/card/components/Card.tsx` is a component. An import is a hook when the file it resolves to is in a `hooks` folder. Type-only imports are allowed. Only relative imports and `aliases` inside `sourceRoot` are checked, and `.test`, `.spec` and `.stories` files are skipped.

The `structure` preset reads `sourceRoot`, `aliases` and `kinds` (as `folders`) from the layout.
