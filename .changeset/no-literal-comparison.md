---
"@tstr/linter": minor
---

Add the `no-literal-comparison` rule to the `named-values` preset. It reports string literals compared with `===`, `!==`, `==` or `!=`, except `typeof` checks and the strings in `ignore` (default `""`). `namedValues()` now loads the tstr plugin.
