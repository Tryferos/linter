# `tstr/identifier-casing`

Require a chosen casing for each kind of declared name. By default, values and functions use camelCase or PascalCase, and types, interfaces, classes, enums and type parameters use PascalCase.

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

Each kind takes the casings it allows. Kinds you leave out keep their default.

| Kind | Names | Default |
| ---- | ----- | ------- |
| `globalConstant` | `const` at the top of a module | camelCase, PascalCase |
| `localConstant` | `const` inside a function, block or namespace | camelCase, PascalCase |
| `variable` | `let` and `var` | camelCase, PascalCase |
| `function` | functions, and variables holding a function | camelCase, PascalCase |
| `object` | variables holding an object literal | camelCase, PascalCase |
| `class` | classes | PascalCase |
| `interface` | interfaces | PascalCase |
| `typeAlias` | `type` aliases | PascalCase |
| `enum` | enums | PascalCase |
| `typeParameter` | type parameters | PascalCase |

Casings: `camelCase`, `PascalCase`, `UPPER_CASE`, `snake_case`. camelCase and PascalCase have no underscores. A destructured name takes the kind of its declaration, `const` or `let`, never `function` or `object`.

```ts
"tstr/identifier-casing": ["error", { globalConstant: ["camelCase", "UPPER_CASE"], function: ["camelCase"] }]
```
