---
"@tstr/linter": minor
---

`classes-to-component` also replaces `border-t` and `border-b` with `Separator`, `gap-*` and `space-*` with `Row`/`Column`, and `mt-*`, `mb-*`, `pt-*` and `pb-*` with `Spacer` by default. The new `presetComponents` option picks which of these built-in replacements are enforced. `replacements` now adds to them instead of replacing them. The `ScrollArea` import path is now `@/components/ui/ScrollArea`.
