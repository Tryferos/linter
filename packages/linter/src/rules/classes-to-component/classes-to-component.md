# `tstr/classes-to-component`

Disallow classes that a design system component replaces. By default:

- `overflow-auto` and `overflow-scroll` (also `overflow-x-*` and `overflow-y-*`), replaced by `ScrollArea`.
- `border-t` and `border-b` (also `border-t-*` and `border-b-*`), replaced by `Separator`.
- `gap-*` and `space-x-*` / `space-y-*`, replaced by `Row` or `Column`.
- `mt-*`, `mb-*`, `pt-*` and `pb-*` (also negative margins), replaced by `Spacer`.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Scroll containers, dividers and spacing styled one by one end up with scrollbars, lines and gaps of different sizes and colors. One component keeps them the same everywhere, and a theme change reaches all of them.

## ❌ Incorrect

```tsx
<div className="h-40 overflow-y-auto">{items}</div>
<div className={cn("flex", isOpen && "md:overflow-scroll")} />
<div className="flex gap-2">{items}</div>
<div className="mt-4" />
```

## ✅ Correct

```tsx
import { ScrollArea } from "@/components/ui/ScrollArea";

<ScrollArea className="h-40">{items}</ScrollArea>
<Row>{items}</Row>
<Spacer />
```

Every string and template literal is checked, not only `className`, so classes kept in constants or passed to `cn` are found too. Variants such as `md:` and the `!` modifier are ignored when matching.

## Options

```ts
{
  ignoredFolders?: string[]; // default: ["components/ui"]
  presetComponents?: (PresetName | { name: PresetName; importPath?: string })[]; // default: all four
  // PresetName: "ScrollArea" | "Separator" | "Row/Column" | "Spacer"
  replacements?: {
    classes: string[];   // globs of class names
    component: string;   // component that replaces them
    importPath?: string; // where it is imported from, named in the message
  }[]; // default: []
}
```

Files in `ignoredFolders` may use the classes, since the primitives there are built from them. An entry matches whole path segments, so `components/ui` matches `src/components/ui/table.tsx` but not `src/components/ui-kit/table.tsx`.

`presetComponents` picks which of the built-in replacements above are enforced. List only the ones you want, or `[]` for none:

```ts
"tstr/classes-to-component": ["error", { presetComponents: ["ScrollArea", "Separator"] }]
```

Write `{ name, importPath }` instead of the name to change the import path the message shows, when your component lives elsewhere than the default. `ScrollArea` and `Separator` default to `@/components/ui/<Component>`; `Row/Column` and `Spacer` name no path, so add one if you want it in the message:

```ts
"tstr/classes-to-component": ["error", {
  presetComponents: [
    { name: "ScrollArea", importPath: "@/components/shared/ScrollArea" },
    "Separator",
    "Row/Column",
    { name: "Spacer", importPath: "@/components/shared/Spacer" },
  ],
}]
```

`replacements` adds your own, checked after the preset components. In `classes`, `*` matches any part of a class name and `{a,b}` either one:

```ts
"tstr/classes-to-component": ["error", {
  replacements: [
    { classes: ["rounded-*", "shadow"], component: "Card", importPath: "@/components/ui/Card" },
  ],
}]
```
