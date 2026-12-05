---
"@tstr/linter": minor
---

Add the `no-side-effect-imports` rule to the `explicit-behavior` preset. It reports imports that bind no name, except paths matching `allow` (default `**/*.css`). `explicitBehavior()` now takes options and loads the tstr plugin.
