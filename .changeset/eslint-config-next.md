---
"@tstr/linter": minor
---

ESLint `tstr()` adds `eslint-config-next/core-web-vitals` before the presets when the project depends on `eslint-config-next`. `next: false` leaves it out. Plugins that both load, like `react-hooks`, share one instance, so ESLint no longer fails with "Cannot redefine plugin".
