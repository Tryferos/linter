# `tstr/named-conditions`

Require every comparison in an `if` to be named first, except type checks and `null`, `undefined` and empty-length guards.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`if (trip.status === statuses.draft && trip.days.length > 3)` makes the reader work out what the check means. `const isDraft = …` and `const isLong = …` say it, and the `if` reads as a sentence.

## ❌ Incorrect

```ts
if (trip.status === statuses.draft) publish(trip);

if (isReady && count > limit) stop();
```

## ✅ Correct

```ts
const isDraft = trip.status === statuses.draft;
if (isDraft) publish(trip);

const isOverLimit = count > limit;
if (isReady && isOverLimit) stop();

if (trip === null) return;
if (items.length === 0) return;

if (error instanceof TypeError) report(error);
if (typeof value === "string") print(value);
```

## Details

A comparison is `===`, `!==`, `==`, `!=`, `<`, `>`, `<=` or `>=`, found in the `if` test directly or inside `&&`, `||` and `!`. Equality with `null` or `undefined`, and `.length` equal to `0`, are guards that read fine as they are, so they are allowed.

Some comparisons only narrow a type when they are in the `if` itself. Naming them would make the code below stop compiling, so these are allowed too:

- `in`, `instanceof` and `typeof`,
- equality on a property two or more levels deep, like `node.parent.type === "Program"`,
- equality on a property of a variable that is assigned again later.

The rule has no options. The `named-values` preset turns it on.
