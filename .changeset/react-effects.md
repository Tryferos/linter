---
"@tstr/linter": minor
---

Add the `react-effects` preset. It turns on every rule of `eslint-plugin-react-you-might-not-need-an-effect`, plus `set-state-in-effect` and `exhaustive-deps`, so effects that React's "You Might Not Need an Effect" replaces are reported. `tstr()` turns it on when the project depends on `react` and the plugin, and in ESLint also on `eslint-plugin-react-hooks`.
