---
"@tstr/linter": minor
---

**Breaking:** presets are now functions. Write `extends: [types()]` instead of `extends: [types]` in oxlint, and `...types()` instead of `...types` in ESLint.

Presets accept typed options, such as `maintaining({ "no-literal-duration": { allowedFiles: ["motion.tokens.ts"] } })` and `modularCode({ maxParams: 4 })`.
