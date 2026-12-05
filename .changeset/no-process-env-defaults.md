---
"@tstr/linter": minor
---

`no-process-env` now reports default values for environment variables in the environment module: `process.env.X ?? value`, `process.env.X || value` and `const { X = value } = process.env`.
