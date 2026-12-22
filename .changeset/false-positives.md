---
"@tstr/linter": patch
---

Fix false positives: `consistent-return` in a `switch` that covers every case (the rule is off, turn on `noImplicitReturns`), type-only re-exports in `no-import-cycle`, overlapping aliases in `module-boundaries`, the root `index` file and config files in `no-barrel-file`, barrels in `file-kind-placement`, and `server-only` and `client-only` in `no-side-effect-imports`.
