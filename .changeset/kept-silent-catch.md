---
"@tstr/linter": minor
---

`no-silent-catch` also reports `await load().catch(() => null)` when the result is kept, like `no-swallowed-error` does for `catch { return null; }`.
