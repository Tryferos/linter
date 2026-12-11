---
"@tstr/linter": minor
---

Add `no-silent-catch` to the `explicit-behavior` preset: a discarded `.catch` can no longer drop the error, like `.catch(() => undefined)`.
