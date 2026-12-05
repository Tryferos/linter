---
"@tstr/linter": minor
---

Add the `no-default-export` rule to the `structure` preset. It reports default exports, except in config, Storybook, declaration and Convex files. With the new `framework: "next"` layout key, which `tstr()` sets when the project depends on `next`, Next.js route files and `pages/` may default-export too.
