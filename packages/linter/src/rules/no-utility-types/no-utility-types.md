# `tstr/no-utility-types`

Disallow TypeScript utility types (`Omit`, `Exclude`, `Extract` by default). Declare explicit, named types instead.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Utility types hide the real shape of data behind type math. Readers must evaluate `Exclude<Extract<Role, ...>, ...>` in their head, and renames silently widen or narrow the result. An explicit type is searchable, documented, and stable.

## ❌ Incorrect

```ts
type Guest = Exclude<Role, "admin">;
function create(input: Omit<User, "id">) {}
```

## ✅ Correct

```ts
type Guest = "viewer" | "editor";

interface CreateUserInput {
  name: string;
  email: string;
}
```

## Options

```ts
{ banned?: string[] } // default: Omit, Exclude, Extract
```

```ts
"tstr/no-utility-types": ["error", { banned: ["Omit", "Partial"] }]
```
