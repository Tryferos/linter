---
"@tstr/linter": minor
---

Add the `no-barrel-file` rule to the `structure` preset. It reports files that only re-export other modules. The entries of isolated `module-boundaries` modules, such as `features/home/index.ts`, may still re-export.
