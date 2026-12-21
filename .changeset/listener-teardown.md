---
"@tstr/linter": minor
---

Add `listener-teardown` to the `explicit-behavior` preset: a function that adds a global listener must return a teardown or pass a `signal`, and `setInterval` can no longer drop its id.
