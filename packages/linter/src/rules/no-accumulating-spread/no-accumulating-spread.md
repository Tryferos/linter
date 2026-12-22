# `tstr/no-accumulating-spread`

Disallow spreading an accumulator into a new object or array on every iteration.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`{ ...byId, [user.id]: user }` copies every entry collected so far, once per item. For 1,000 users that is about half a million copies where 1,000 would do, and the slowdown only shows once the list grows.

## ❌ Incorrect

```ts
const byId = users.reduce((byId, user) => ({ ...byId, [user.id]: user }), {});

let names: string[] = [];
for (const user of users) {
  names = [...names, user.name];
}
```

## ✅ Correct

```ts
const byId = Object.fromEntries(users.map((user) => [user.id, user]));

const names = users.map((user) => user.name);

const totals = new Map<string, number>();
for (const { sku, quantity } of items) {
  totals.set(sku, (totals.get(sku) ?? 0) + quantity);
}
```

In a `reduce`, adding to the accumulator would change a parameter, which `no-param-mutation` reports. A `for` loop that fills a local array, `Map` or `Set` changes nothing the caller holds.

The first parameter of a `reduce` or `reduceRight` callback is reported when it is spread inside the callback. A variable is reported when a loop assigns it an array or object that spreads the variable itself. A function inside the loop starts over, since it may not run on every iteration.
