# `tstr/identifier-casing`

Require camelCase or PascalCase for variables and functions, and PascalCase for types, interfaces, classes, enums and type parameters.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

One casing per kind of thing lets readers tell a type from a value at a glance, and nobody has to remember whether a constant was `MAX_RETRIES` or `maxRetries`.

## ❌ Incorrect

```ts
const MAX_RETRIES = 3;
const { first_name } = user;
function get_user() {}
type user_id = string;
function first<item>(items: item[]) {}
```

## ✅ Correct

```ts
const maxRetries = 3;
const { first_name: firstName } = user;
function getUser() {}
type UserId = string;
function first<Item>(items: Item[]) {}
```

Only declared names are checked. Property keys, parameters and imported names often come from outside code and are left alone. A leading underscore counts as an underscore.

## Options

None.
