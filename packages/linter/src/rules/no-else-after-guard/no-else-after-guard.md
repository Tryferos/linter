# `tstr/no-else-after-guard`

Disallow `else` after an `if` block that ends in `return`, `throw`, `continue` or `break`.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |
| Fixable | Yes, unless the `else` has comments or declares names, or is an `else if` branch of another `if` |

## Why

When the `if` block already leaves, the `else` only adds a level of nesting. Handling the special case first and carrying on below it keeps the main path flat, so it reads top to bottom.

## ❌ Incorrect

```ts
function price(item: Item) {
  if (item.free) {
    return 0;
  } else {
    return item.price * item.quantity;
  }
}

for (const user of users) {
  if (user.blocked) {
    continue;
  } else {
    notify(user);
  }
}
```

## ✅ Correct

```ts
function price(item: Item) {
  if (item.free) return 0;
  return item.price * item.quantity;
}

for (const user of users) {
  if (user.blocked) continue;
  notify(user);
}
```

Only the last statement of the `if` block counts. An `else if` after a guard is reported too. It replaces ESLint's `no-else-return`, which only knows `return`.
