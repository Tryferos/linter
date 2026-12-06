---
"@tstr/linter": minor
---

`module-boundaries` layers take `submodules`: modules nested inside a module, found by folder or name pattern, with an import policy for ancestors, descendants and siblings. By default children use their parents' internals, and parents and siblings import a child only through its entry.
