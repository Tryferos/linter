# `tstr/no-silent-catch`

Disallow promise handlers that drop the error, like `.catch(() => undefined)`.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`no-floating-promises` asks for every promise to be handled, and `no-empty-function` reports `() => {}`, but `.catch(() => undefined)` passes both while still throwing the error away. When the preload, the save or the request fails, nothing shows it: no log, no state, no error for the caller.

## ❌ Incorrect

```ts
void loadTextures().catch(() => undefined);

await saveTrip(trip).catch(() => {});

void import("./SearchTrace").catch(() => null);

void saveTrip(trip).then(showSaved, noop);
```

## ✅ Correct

```ts
void loadTextures().catch((error: unknown) => logger.warn("textures", error));

await saveTrip(trip).catch(() => setStatus(statuses.failed));

const texture = await loadTexture(url).catch(() => undefined);
if (texture === undefined) showFallback();
```

## Details

A handler is reported when it is a function whose body is empty, or that returns only `undefined`, a literal like `null` or `false`, or `void 0`, and the result is thrown away: the call is a statement on its own, behind `await` in a statement, or behind `void`. When the result is kept, like `await load().catch(() => undefined)` assigned to a variable, the value stands in for the failure and the code after it can check it.

The second argument of `.then` counts as well. A handler passed by name is reported when it is called `noop`, or when the file declares it as a function that does nothing. Other names, like an imported `report`, are not reported. [`no-swallowed-error`](../no-swallowed-error/no-swallowed-error.md) does the same for `catch` blocks.

The rule has no options. The `explicit-behavior` preset turns it on.
