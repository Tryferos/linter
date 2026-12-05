---
"@tstr/linter": minor
---

Add a shared `layout` for the `structure`, `components` and `design-system` presets. Define `sourceRoot`, `aliases`, `componentFolders`, `kinds`, `kindFolders`, `vendored` and `layers` once with `defineLayout` from `@tstr/linter/layout`, and every rule that reads folders uses them. Options passed for a single rule still win. `ignoredFolders` entries may now also name a file.
