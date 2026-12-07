---
"@tstr/linter": minor
---

Add `cognitive-complexity` and use it in the `modular-code` preset instead of `sonarjs/cognitive-complexity`. It counts the same way, except that the cases of a `switch` add no nesting, so an `if` inside a case costs 1.
