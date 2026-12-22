# `tstr/no-console`

Disallow `console` outside the logger module (`logger.ts` by default).

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A `console.log` left from debugging ships to every user and can print data that should stay private. Logging spread over the code can't be leveled, silenced in tests or sent to an error tracker without editing every call. One logger module is the place to change all of that at once.

## ❌ Incorrect

```ts
// src/features/cart/checkout.ts
console.error("payment failed", error);
```

## ✅ Correct

```ts
// src/lib/logger.ts
export const logger = {
  error: (...values: unknown[]) => console.error(...values),
};

// src/features/cart/checkout.ts
logger.error("payment failed", error);
```

Members of `console`, `globalThis.console`, `window.console` and `self.console` are reported, and so is destructuring them. Passing `console` itself around is not, and neither is a `console` the file declares or imports.

## Options

```ts
{ allowedFiles?: string[] } // default: ["logger.ts"]
```

An entry matches a file whose path is equal to it or ends with `/<entry>`.

```ts
"tstr/no-console": ["error", { allowedFiles: ["src/lib/log.ts"] }]
```
