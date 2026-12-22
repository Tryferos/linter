# `tstr/no-swallowed-error`

Disallow `catch` blocks that neither use the error nor do anything about it.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`catch { return null }` passes `no-empty`, but the failure is gone: no log, no message, and a caller that can't tell "not found" from "the server is down". It is the quickest way to make an error disappear, and the hardest to find later.

## ❌ Incorrect

```ts
try {
  return await loadUser(id);
} catch {
  return null;
}
```

## ✅ Correct

```ts
try {
  return await loadUser(id);
} catch (error) {
  logger.error("loadUser", error);
  return null;
}

try {
  return await loadUser(id);
} catch (error) {
  throw new Error(`Can't load user ${id}`, { cause: error });
}
```

## Details

A `catch` is accepted when it reads the error, calls a function, assigns a variable or throws. `try { …; return true; } catch { return false; }` is accepted too, and so is the opposite, since whether the code throws is the question it answers.

`preserve-caught-error`, which the preset turns on as well, asks for the `cause` when a new error is thrown. [`no-silent-catch`](../no-silent-catch/no-silent-catch.md) does the same as this rule for promises.

The rule has no options. The `explicit-behavior` preset turns it on.
