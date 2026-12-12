---
"@tstr/linter": minor
---

Add `named-conditions` to the `named-values` preset: a comparison in an `if` must be named first, like `const isDraft = trip.status === statuses.draft`. `null`, `undefined` and empty-length guards stay allowed.
