# `tstr/no-unvalidated-json`

Require the result of `JSON.parse` and `response.json()` to be validated, or typed `unknown`.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Both return `any`, so `const user: User = await response.json()` compiles whatever the server sends. It is a type cast without the `as`. When the shape changes, the error shows up far away, as `undefined is not a function`.

## ❌ Incorrect

```ts
const user: User = JSON.parse(text);

async function loadUser(): Promise<User> {
  const response = await apiClient.get("/user");
  return response.json();
}
```

## ✅ Correct

```ts
const user = userSchema.parse(JSON.parse(text));

const body: unknown = await response.json();
if (isUser(body)) show(body);
```

## Details

`JSON.parse(…)` and any `.json()` call without arguments are reported when the result is assigned, returned or read directly. They are accepted when the result is:

- passed to a function, like `userSchema.parse(…)` or `.then(userSchema.parse)`, which is trusted to check it,
- assigned to a variable typed `unknown`,
- returned from a function whose return type is `unknown` or `Promise<unknown>`.

The rule has no options. The `types` preset turns it on.
