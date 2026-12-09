---
"@tstr/linter": patch
---

`single-use-file-grouping` no longer asks to group files when every other file in the kind folder would move too, which left `components/` holding a single folder.
