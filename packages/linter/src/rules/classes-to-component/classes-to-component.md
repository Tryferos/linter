# `tstr/classes-to-component`

Disallow classes that a design system component replaces. By default, `overflow-auto` and `overflow-scroll` (also `overflow-x-*` and `overflow-y-*`), which the scroll area component replaces.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Scroll containers or dividers styled one by one end up with scrollbars and lines of different widths and colors. One component keeps them the same everywhere, and a theme change reaches all of them.

## ❌ Incorrect

```tsx
<div className="h-40 overflow-y-auto">{items}</div>
<div className={cn("flex", isOpen && "md:overflow-scroll")} />
```

## ✅ Correct

```tsx
import { ScrollArea } from "@/components/ui/scroll-area";

<ScrollArea className="h-40">{items}</ScrollArea>
```

Every string and template literal is checked, not only `className`, so classes kept in constants or passed to `cn` are found too. Variants such as `md:` and the `!` modifier are ignored when matching.

## Options

```ts
{
  ignoredFolders?: string[]; // default: ["components/ui"]
  replacements?: {
    classes: string[];   // globs of class names
    component: string;   // component that replaces them
    importPath?: string; // where it is imported from, named in the message
  }[]; // default: [{ classes: ["overflow-{x-,y-,}{auto,scroll}"], component: "ScrollArea", importPath: "@/components/ui/scroll-area" }]
}
```

Files in `ignoredFolders` may use the classes. An entry matches whole path segments, so `components/ui` matches `src/components/ui/table.tsx` but not `src/components/ui-kit/table.tsx`.

In `classes`, `*` matches any part of a class name and `{a,b}` either one. Setting `replacements` replaces the default, so list the scroll area again when you add your own:

```ts
"tstr/classes-to-component": ["error", {
  replacements: [
    { classes: ["overflow-{x-,y-,}{auto,scroll}"], component: "ScrollArea", importPath: "@/components/ui/ScrollArea" },
    { classes: ["border-{t,b}", "border-{t,b}-*"], component: "Separator", importPath: "@/components/ui/Separator" },
  ],
}]
```
