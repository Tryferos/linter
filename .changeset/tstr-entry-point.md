---
"@tstr/linter": minor
---

Add `tstr()` in `@tstr/linter/oxlint` and `@tstr/linter/eslint`: one config with every preset that fits the project. It reads `package.json`, `tsconfig.json` paths and `components.json` to pick presets, plugins, ignores and the layout, and turns off style rules in vendored files.
