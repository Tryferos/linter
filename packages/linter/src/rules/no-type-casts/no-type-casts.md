# `tstr/no-type-casts`

Disallow type assertions (`x as T`, `<T>x`). `as const` is allowed by default.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A cast tells the compiler to trust you instead of checking. When the data changes shape, the cast keeps compiling and the bug ships. Type guards, schema validation and `satisfies` keep the checker in the loop.

## ❌ Incorrect

```ts
const user = response as User;
const user = <User>response;
const id = input as unknown as UserId;
```

## ✅ Correct

```ts
const user = userSchema.parse(response);
const config = { port: 3000 } satisfies Config;
const sizes = ["sm", "lg"] as const;
```

## Options

```ts
{ allowConst?: boolean } // default: true
```

```ts
"tstr/no-type-casts": ["error", { allowConst: false }]
```
