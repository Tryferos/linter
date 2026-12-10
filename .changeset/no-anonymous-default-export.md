---
"@tstr/linter": minor
---

Breaking: `tstr/no-default-export` is now `tstr/no-anonymous-default-export`. Like `import/no-anonymous-default-export`, it allows named default exports and reports anonymous ones, with the same `allow*` options. ESLint `tstr()` turns Next's copy off while `structure` is on. The `framework` layout option now only affects `only-export-components`.
