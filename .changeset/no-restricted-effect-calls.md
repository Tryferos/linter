---
"@tstr/linter": minor
---

Add the `no-restricted-effect-calls` rule to the `react-effects` preset. It reports calls in effects that have a better place, data fetching with `fetch`, `axios`, `ky` and `apiClient` by default. List your own calls and where they belong with `restricted`.
