# `tstr/no-silent-catch`

Disallow `.catch` handlers that drop the error, like `.catch(() => undefined)`.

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
```

## ✅ Correct

```ts
void loadTextures().catch((error: unknown) => logger.warn("textures", error));

await saveTrip(trip).catch(() => setStatus(statuses.failed));

const texture = await loadTexture(url).catch(() => undefined);
if (texture === undefined) showFallback();
```

## Details

A handler is reported when it is a function whose body is empty, or that returns only `undefined`, a literal like `null` or `false`, or `void 0`, and the result of `.catch` is thrown away: the call is a statement on its own, behind `await` in a statement, or behind `void`. When the result is kept, like `await load().catch(() => undefined)` assigned to a variable, the value stands in for the failure and the code after it can check it.

A handler passed by name, like `.catch(ignore)`, is not reported.

The rule has no options. The `explicit-behavior` preset turns it on.
