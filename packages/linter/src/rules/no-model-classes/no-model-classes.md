# `tstr/no-model-classes`

Disallow classes in model files. Write plain functions that take the data as their first argument.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Plain data survives JSON, server/client boundaries and caches; class instances lose their methods there. Functions that take the data work on whatever the API or database returned, without wrapping it first.

## ❌ Incorrect

```ts
// src/models/user.model.ts
export class User {
  constructor(private readonly age: number) {}
  isAdult() {
    return this.age >= 18;
  }
}
```

## ✅ Correct

```ts
// src/models/user.model.ts
export function isAdult(user: User): boolean {
  return user.age >= 18;
}
```

Only model files are checked: `models/<name>.model.ts` or `models/<folder>/<name>.model.ts`, in lowercase kebab-case.

## Options

None.
