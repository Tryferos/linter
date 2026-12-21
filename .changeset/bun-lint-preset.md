---
"@tstr/linter": minor
---

Add `@tstr/linter/bun` for Bun 1.5's built-in linter. Use `export default tstr()` in `oxlint.config.ts` without installing Oxlint. Type-aware rules are on by default, except for the Oxlint-only class instance assignment check. The patched Effect preset remains exclusive to Oxlint.
