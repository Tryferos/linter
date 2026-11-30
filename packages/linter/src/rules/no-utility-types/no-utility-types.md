# `tstr/no-utility-types`

Disallow TypeScript utility types (`Partial`, `Omit`, `Pick`, ...). Declare explicit, named types instead.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Utility types hide the real shape of data behind type math. Readers must evaluate `Omit<Pick<User, ...>, ...>` in their head, and renames silently widen or narrow the result. An explicit type is searchable, documented, and stable.

## ❌ Incorrect

```ts
type UserPatch = Partial<User>;
function create(input: Omit<User, "id">) {}
```

## ✅ Correct

```ts
interface UserPatch {
  name?: string;
  email?: string;
}

interface CreateUserInput {
  name: string;
  email: string;
}
```

## Options

```ts
{ banned?: string[] } // default: Partial, Required, Pick, Omit, Readonly, Record, Exclude, Extract
```

```ts
"tstr/no-utility-types": ["error", { banned: ["Partial", "Omit"] }]
```
