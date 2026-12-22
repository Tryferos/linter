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

const trips = await loadTrips().catch(() => []);
```

## ✅ Correct

```ts
void loadTextures().catch((error: unknown) => logger.warn("textures", error));

await saveTrip(trip).catch(() => setStatus(statuses.failed));

const texture = await loadTexture(url).catch((error: unknown) => {
  logger.warn("texture", error);
  return undefined;
});
```

## Details

A handler is reported when it is a function whose body is empty, or that returns only `undefined`, a literal like `null` or `false`, `[]`, `{}`, or `void 0`. It makes no difference whether the result is kept: the caller can't tell "nothing found" from "the server is down". `load().then(() => true, () => false)` and `load().then(() => true).catch(() => false)` are accepted, since whether the promise rejects is the question they answer.

The second argument of `.then` counts as well. A handler passed by name is reported when it is called `noop`, or when the file declares it as a function that does nothing. Other names, like an imported `report`, are not reported. [`no-swallowed-error`](../no-swallowed-error/no-swallowed-error.md) does the same for `catch` blocks.

The rule has no options. The `explicit-behavior` preset turns it on.
