---
"@tstr/linter": minor
---

`modular-code` no longer enables `complexity`. `sonarjs/cognitive-complexity` limits complexity alone, so a `switch` counts as 1 and `?.` and `??` count as 0.
