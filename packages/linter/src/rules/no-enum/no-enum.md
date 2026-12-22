# `tstr/no-enum`

Disallow TypeScript `enum` and `const enum`. Use an `as const` object or a union type.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |
| Fixable | Yes, for enums that are not exported and have only string members |

## Why

Enums are the main TypeScript feature that emits runtime code, so they break type-stripping runtimes (`node --strip-types`, `erasableSyntaxOnly`). Numeric enums also accept any number, and `const enum` breaks under isolated modules. An `as const` object gives the same named values with plain JavaScript semantics.

## ❌ Incorrect

```ts
enum Role {
  Admin = "admin",
  User = "user",
}
```

## ✅ Correct

```ts
export const Role = {
  Admin: "admin",
  User: "user",
} as const;

export type Role = (typeof Role)[keyof typeof Role];
```

## Options

None.
