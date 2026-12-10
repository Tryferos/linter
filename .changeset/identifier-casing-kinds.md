---
"@tstr/linter": minor
---

`identifier-casing` takes a casing per kind of name: `globalConstant`, `localConstant`, `variable`, `function`, `object`, `class`, `interface`, `typeAlias`, `enum` and `typeParameter`, each a list of `camelCase`, `PascalCase`, `UPPER_CASE` or `snake_case`. Defaults are unchanged. The `naming` preset passes them on, like `naming({ "identifier-casing": { globalConstant: ["UPPER_CASE"] } })`.
