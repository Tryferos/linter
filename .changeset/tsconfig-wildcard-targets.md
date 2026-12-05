---
"@tstr/linter": patch
---

Project detection ignores tsconfig `paths` whose target has no `*`, since they point to one file rather than a folder.
