---
"@tstr/linter": minor
---

The `components` preset turns on `only-export-components`, so a file that exports components exports nothing else but constants and Fast Refresh keeps working. With `framework: "next"`, Next's route exports such as `metadata` are allowed. It is off in vendored, story and test files. ESLint needs `eslint-plugin-react-refresh`; `tstr()` adds the rule when the project depends on it, and `components({ reactRefresh: false })` leaves it out.
