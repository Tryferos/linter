# `tstr/no-unjustified-disable`

Require comments that turn lint rules off to name the rules, give a reason and cover only a few lines.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`/* eslint-disable */` at the top of a file makes every report in it go away, now and for all code added later. A rule that can be turned off without a word is a suggestion. With a reason next to it, a reviewer can tell an exception from a shortcut.

## ❌ Incorrect

```ts
/* eslint-disable */

// eslint-disable-next-line
console.log(result);

// eslint-disable-next-line no-console
console.log(result);

/* eslint no-console: "off" */
```

## ✅ Correct

```ts
// eslint-disable-next-line no-console -- the CLI prints its result
console.log(result);

/* eslint-disable no-bitwise -- the hash is defined with bit operations */
hash = (hash << 5) - hash + code;
/* eslint-enable no-bitwise */
```

## Details

`eslint-disable` and `oxlint-disable` are checked in all their forms. Without `-line` or `-next-line`, the comment needs an `enable` comment below it. A directive that would hide this rule's own report is reported on the line above it.

A project that wants a rule off everywhere changes its lint config, where it is reviewed once.

Code generators often start their files with `/* eslint-disable */`. Leave those files out with `ignorePatterns`. `tstr()` does so for Next.js, Convex and MSW.

## Options

```ts
{ minReasonLength?: number } // default: 10
```

```ts
"tstr/no-unjustified-disable": ["error", { minReasonLength: 20 }]
```
