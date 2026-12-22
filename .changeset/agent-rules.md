---
"@tstr/linter": minor
---

Add five rules, on by default: `no-unjustified-disable` (a disable comment names its rules and says why), `no-swallowed-error` (a `catch` logs, returns or rethrows the error), `no-unvalidated-json` (parsed JSON goes through a schema), `no-redundant-comments` (no commented-out code or comments that repeat the code) and `no-hollow-tests` (no `.only`, `.skip` or test without an assertion). A rethrown error now also needs its `cause`.
