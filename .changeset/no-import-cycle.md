---
"@tstr/linter": minor
---

Add the `no-import-cycle` rule to the `structure` preset. It reports an import that leads back to the importing file and lists the files of the cycle. Type-only and dynamic imports don't count.
