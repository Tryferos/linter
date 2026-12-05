---
"@tstr/linter": minor
---

`design-system` takes `shadcn: false` to keep only its own rules, without `@shadcn/lint`. `tstr()` turns it on for projects with Tailwind and adds the shadcn rules only when `@shadcn/lint` is installed.
