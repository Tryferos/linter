---
"@tstr/linter": minor
---

Add the `module-boundaries` rule to the `structure` preset. Each layer imports only itself and the layers below it (by default shared → ui → components → features → app), feature modules can't import each other, and the rest of the code imports a feature only through its `index`. Layers, entries, the one name an entry exports, and whether every file must be in a layer are configurable.
