---
"@tstr/linter": minor
---

**Breaking:** `scroll-area-only` is now `classes-to-component`. It takes a list of `replacements`, each with class globs and the component to use instead, and defaults to the scroll area. Replace `"scroll-area-only": { component, importPath }` with `"classes-to-component": { replacements: [{ classes: ["overflow-{x-,y-,}{auto,scroll}"], component, importPath }] }`.
