---
"@tstr/linter": minor
---

Add the `components` preset for oxlint and ESLint with the `main-component-first`, `props-above-component` and `no-inline-type-operators` rules. They check `.tsx` files in `components` folders; change the folders with `componentFolders`. shadcn's `components/ui` is skipped by default; change that with `ignoredFolders`.
