---
"@tstr/linter": minor
---

`classes-to-component` no longer names `@/components/ui/Spacer` in the `Spacer` message, since `Spacer` is not a shadcn component. Set it with `presetComponents: [{ name: "Spacer", importPath }]`.
