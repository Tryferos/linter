---
"@tstr/linter": minor
---

Add `tstr doctor`, which lists the presets that are on, the ones that are off and why, and the compiler options the rules rely on. `tstr()` now names a preset that is off for a missing package on stderr, and finds lint packages in the workspace root and `paths` in extended tsconfigs.
