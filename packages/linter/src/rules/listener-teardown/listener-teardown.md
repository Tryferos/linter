# `tstr/listener-teardown`

Require functions that add a global listener or start an interval to offer a way to stop it.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`window` and `document` live as long as the page, and so do their listeners. A helper that adds one and returns nothing leaves its caller no way to stop it: a second call adds a second listener, and an unmounted component keeps reacting. A listener that removes itself has the same problem, because the event it waits for may never come.

## ❌ Incorrect

```ts
function holdInPlace(anchor: Element) {
  const stop = () => window.removeEventListener("wheel", stop);
  window.addEventListener("wheel", stop);
}

useEffect(() => {
  document.addEventListener("keydown", onKeyDown);
}, []);

function startPolling() {
  setInterval(poll, pollIntervalMs);
}
```

## ✅ Correct

```ts
function holdInPlace(anchor: Element) {
  const stop = () => window.removeEventListener("wheel", stop);
  window.addEventListener("wheel", stop);
  return stop;
}

useEffect(() => {
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, []);

function startPolling() {
  const timer = setInterval(poll, pollIntervalMs);
  return () => clearInterval(timer);
}
```

## Details

A listener on `window`, `document`, `globalThis`, `navigation` or `visualViewport` is reported when it is added in an effect or in a named function, unless one of these holds:

- The function, or one around it up to the effect, returns something other than `undefined` or a literal.
- The options have `once` or `signal`, or come from a variable or a spread.
- Another function in the file removes the same handler, like a `start` and `stop` pair.

Listeners on other targets are not reported, because they go away with their element. Neither are listeners added at the top level of a module, in unnamed callbacks and class methods, or in the event handlers of components and hooks.

`setInterval` in a function is reported when its id is dropped, so nothing can clear it.

The rule has no options. The `explicit-behavior` preset turns it on.
