# `tstr/no-param-mutation`

Disallow `Object.assign` and similar calls that change a parameter, which `no-param-reassign` misses.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`no-param-reassign` with `props: true` reports `shader.fragmentShader = code`, but not `Object.assign(shader, { fragmentShader: code })`, which changes the same object. The caller still holds that object, so the change shows up far from the line that made it.

## ❌ Incorrect

```ts
function withDefaults(options: Options) {
  Object.assign(options, { retries: 3 });
  return options;
}

function hide(card: Card) {
  Reflect.deleteProperty(card.style, "display");
}
```

## ✅ Correct

```ts
function withDefaults(options: Options) {
  return { ...options, retries: 3 };
}

function merge(options: Options) {
  return Object.assign({}, options, { retries: 3 });
}
```

## Details

The first argument of `Object.assign`, `Object.defineProperty`, `Object.defineProperties`, `Object.setPrototypeOf`, `Reflect.set`, `Reflect.defineProperty`, `Reflect.deleteProperty` and `Reflect.setPrototypeOf` is reported when it is a parameter or a property of one, like `options.style`. Destructured, default and rest parameters count, and so do the parameters of outer functions.

When an API asks you to change what it passes, like Three.js's `onBeforeCompile(shader)`, disable the rule on that line and say why.

The rule has no options. The `modular-code` preset turns it on next to `no-param-reassign`.
