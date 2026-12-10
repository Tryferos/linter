---
"@tstr/linter": minor
---

New `prefer-ui-primitives` rule in `design-system`. It reports HTML elements that a UI primitive replaces, like `<button>` when `components/ui` has `button.tsx` or `Button.tsx`. The primitive folders come from `layout.vendored`, and `primitives` maps elements to components.
