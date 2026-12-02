# `tstr/scroll-area-only`

Disallow `overflow-auto` and `overflow-scroll` classes (also `overflow-x-*` and `overflow-y-*`). Scroll through the design system's scroll area component.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Scroll containers styled one by one end up with scrollbars of different widths and colors. One component keeps them the same everywhere.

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

Every string and template literal is checked, not only `className`, so classes kept in constants or passed to `cn` are found too.

## Options

```ts
{
  ignoredFolders?: string[]; // default: ["components/ui"]
  component?: string;        // default: "ScrollArea"
  importPath?: string;       // default: "@/components/ui/scroll-area"
}
```

Files in `ignoredFolders` may use the classes. An entry matches whole path segments, so `components/ui` matches `src/components/ui/table.tsx` but not `src/components/ui-kit/table.tsx`. `component` and `importPath` only change the message.

```ts
"tstr/scroll-area-only": ["error", { component: "Scroller", importPath: "@acme/ui" }]
```
