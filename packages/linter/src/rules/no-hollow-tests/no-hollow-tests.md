# `tstr/no-hollow-tests`

Disallow tests that can't fail or don't run: without an assertion, focused or skipped.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A failing test can be made to pass by skipping it, by focusing another one, or by deleting its assertion. The suite is green afterwards and checks less than before.

## ❌ Incorrect

```ts
it.only("adds", () => {
  expect(add(1, 1)).toBe(2);
});

it.skip("subtracts", () => {
  expect(subtract(2, 1)).toBe(1);
});

it("multiplies", () => {
  multiply(2, 3);
});
```

## ✅ Correct

```ts
it("adds", () => {
  expect(add(1, 1)).toBe(2);
});

it("multiplies", () => {
  expect(multiply(2, 3)).toBe(6);
});

it.todo("divides by zero");
```

## Details

Only `.test` and `.spec` files, and files in `test/`, `tests/`, `e2e/` and `__tests__/` folders, are checked. `it`, `test`, `describe` and `suite` count, with any chain, like `it.concurrent.only` or `describe.each(rows).skip`, and so do `fit`, `fdescribe`, `xit`, `xtest` and `xdescribe`. That covers Vitest, Jest, `bun:test`, `node:test` and Playwright.

A call is an assertion when a name in it matches one of `assertions`, so `expect(…).toBe`, `assert.equal`, `fc.assert` and your own `expectRows` all count. So do a `throw` and a method of the test's own argument, like `t.is(…)`.

## Options

```ts
{ assertions?: string[] } // default: ["expect*", "assert*", "should*", "check*", "verify*"]
```

```ts
"tstr/no-hollow-tests": ["error", { assertions: ["expect*", "run*Cases"] }]
```
