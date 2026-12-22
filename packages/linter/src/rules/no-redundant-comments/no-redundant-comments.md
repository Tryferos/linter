# `tstr/no-redundant-comments`

Disallow commented-out code, and comments that only repeat the line below them.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Commented-out code is never run, checked or renamed, so it goes stale and leaves the reader to guess whether it still matters. A comment like `// increment the counter` costs a line and says nothing the code doesn't. Both hide the comments that do explain something.

## ❌ Incorrect

```ts
// const total = items.reduce(sum, 0);
const total = getTotal(items);

// get the user
const user = getUser(id);
```

## ✅ Correct

```ts
const total = getTotal(items);

// The session can outlive the account, so the user may be gone.
const user = getUser(id);
```

## Details

- **Commented-out code**: a comment is reported when it parses as statements like `const`, `return`, `if`, `import`, a call or an assignment. Line comments on consecutive lines are read together.
- **Repeated code**: a comment of at most 6 words on its own line is reported when every word, apart from filler like `the`, also appears in the line below.

JSDoc comments are not checked, and neither are links, `TODO`, `FIXME`, `HACK`, `NOTE` or directives like `eslint-disable`.

The rule has no options. The `maintaining` preset turns it on.
