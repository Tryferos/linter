# `tstr/no-literal-comparison`

Disallow comparing against string literals. Compare against a named value.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`status === "draft"` spells the value out wherever it is checked, so a typo or a renamed status is only found at runtime. A named value is written once, and naming the condition says why it is checked.

## ❌ Incorrect

```ts
if (article.status === "draft") {
  hide(article);
}
```

## ✅ Correct

```ts
// src/data/statuses.ts
export const statuses = { draft: "draft", published: "published" } as const;

// src/features/article/lib/visibility.ts
const isDraft = article.status === statuses.draft;
if (isDraft) {
  hide(article);
}
```

`typeof value === "string"` and comparisons with `""` are allowed. `switch` cases are not checked.

## Options

```ts
{
  ignore?: string[]; // default: [""]
}
```

`ignore` lists strings that may be compared without a name. Setting it replaces the default.

```ts
"tstr/no-literal-comparison": ["error", { ignore: ["", "production"] }]
```
