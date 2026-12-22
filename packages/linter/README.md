# @tstr/linter

Lint rules for TypeScript and React, and one config that adds the typescript-eslint, React and Tailwind rules your project can run. Works in **oxlint**, **ESLint** and **Bun**.

```tsx
// src/features/trips/components/TripList.tsx
import { Tag } from "@/features/blog/components/Tag"; // module-boundaries

type Props = { trips: Trip[]; onOpen: () => void };

export function TripList({ trips, onOpen }: Props) {
  useEffect(() => {
    window.addEventListener("keydown", onOpen); // listener-teardown
    void preload().catch(() => undefined); // no-silent-catch
  }, [onOpen]);

  return (
    <ul>
      {trips.map((trip) => (
        <div key={trip.id}> {/* list-item-children */}
          {trip.status === "draft" && <Tag />} {/* no-literal-comparison */}
          <Button onClick={onOpen}><IconArrow /></Button> {/* icon-button-tooltip */}
        </div>
      ))}
    </ul>
  );
}
```

## Setup

```sh
bun add -d @tstr/linter oxlint oxlint-tsgolint
```

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { tstr } from "@tstr/linter/oxlint";

export default defineConfig(tstr());
```

`tstr()` reads `package.json`, `tsconfig.json` and `components.json` to pick presets, path aliases and the folder of generated UI code. In a monorepo it also finds lint packages installed in the root, and paths from the tsconfigs it `extends`.

Only the rules that find bugs run. `style: true` adds the ones about names, folder layout, literals, sizes and access points:

```ts
export default defineConfig(tstr({ style: true }));
```

A preset that is off because a package is missing is named on stderr. `bunx tstr doctor` lists what is on, what is off and why, and which compiler options the rules rely on.

<details>
<summary>ESLint</summary>

```sh
bun add -d @tstr/linter eslint typescript-eslint @eslint-react/eslint-plugin eslint-plugin-unicorn
```

```js
// eslint.config.mjs
import { tstr } from "@tstr/linter/eslint";

export default await tstr();
```

</details>

<details>
<summary>Bun 1.5 or later</summary>

```sh
bun add -d @tstr/linter
bun lint --no-script
```

```ts
// oxlint.config.ts
import { tstr } from "@tstr/linter/bun";

export default tstr();
```

</details>

## What it blocks

Grouped by preset. A preset that needs packages is off until `package.json` lists them. [Without `style: true`](https://github.com/Tryferos/linter/blob/main/packages/linter/docs/configuration.md#style), only the rules that find bugs run.

### `explicitBehavior`

Needs, in ESLint: `@eslint-react/eslint-plugin`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`no-silent-catch`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-silent-catch/no-silent-catch.md) | `void save().catch(() => undefined)` | `void save().catch(reportError)` |
| [`no-swallowed-error`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-swallowed-error/no-swallowed-error.md) | `try { … } catch { return null; }` | Log it, return it, or `throw new Error(message, { cause: error })` |
| [`listener-teardown`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/listener-teardown/listener-teardown.md) | `useEffect(() => { window.addEventListener("resize", update); }, [])` | Return a function that removes the listener. Same for `setInterval` |
| [`list-item-children`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/list-item-children/list-item-children.md) | `<ul><div>…</div></ul>` | `<ul><li>…</li></ul>` |
| [`no-duplicate-sibling-keys`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-duplicate-sibling-keys/no-duplicate-sibling-keys.md) | `<Body key={id} /><Face key={id} />` | A different `key` for each sibling |
| [`no-side-effect-imports`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-side-effect-imports/no-side-effect-imports.md) | `import "./analytics"` | `import { startAnalytics } from "./analytics"` |

Also a rethrown error without its `cause`, `a == b`, `<button>` without `type`, and `key={index}`.

### `strictTypes` and `types`

`strictTypes` needs, in oxlint: `oxlint-tsgolint`. In ESLint: `typescript-eslint`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`no-type-casts`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-type-casts/no-type-casts.md) | `response as User` | `userSchema.parse(response)`, `satisfies` or `as const` |
| [`no-unvalidated-json`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-unvalidated-json/no-unvalidated-json.md) | `const user: User = await response.json()` | `userSchema.parse(await response.json())` |
| [`no-utility-types`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-utility-types/no-utility-types.md) | `Omit<User, "id">` | A named type with its own fields |
| [`no-enum`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-enum/no-enum.md) | `enum Role { Admin = "admin" }` | `const Role = { Admin: "admin" } as const` |

`strictTypes` adds typescript-eslint's `strictTypeChecked` and `stylisticTypeChecked`: `any`, `user!`, unhandled promises and deprecated APIs. On top of those it blocks `count && <Badge />` with a number, and a `switch` that misses a union member.

### `reactEffects` and `reactCompiler`

`reactEffects` needs `react`, `eslint-plugin-react-you-might-not-need-an-effect`, and in ESLint `eslint-plugin-react-hooks`. `reactCompiler` needs `babel-plugin-react-compiler`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`no-restricted-effect-calls`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-restricted-effect-calls/no-restricted-effect-calls.md) | `useEffect(() => { void fetch(url).then(setUser); }, [url])` | `useQuery({ queryKey, queryFn })` |

Also state derived or reset in an effect, chained state updates, event logic in effects and missing dependencies. `reactCompiler` blocks importing `useMemo`, `useCallback` and `memo`.

### `structure`

Reads the folders `components`, `hooks`, `lib`, `data`, `types` and `features/*`. [Change them](https://github.com/Tryferos/linter/blob/main/packages/linter/docs/configuration.md#layout) if yours differ.

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`module-boundaries`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/module-boundaries/module-boundaries.md) | `features/home` importing from `features/cart`; `lib` importing from `components` | Move shared code to a lower layer. Routes import a feature through its `index` |
| [`no-import-cycle`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-import-cycle/no-import-cycle.md) | `lib/money.ts → features/cart/total.ts → lib/money.ts` | Imports that go one way |
| [`no-barrel-file`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-barrel-file/no-barrel-file.md) | `export * from "./Card"` in `components/index.ts` | Import `components/Card` directly |
| [`no-hook-imports`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-hook-imports/no-hook-imports.md) | `import { useTrip } from "@/hooks/useTrip"` in `lib/` | Pass the value as an argument |
| [`file-kind-placement`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/file-kind-placement/file-kind-placement.md) | `export function formatPrice()` in `components/Card.tsx` | `lib/format-price.ts` |
| [`type-placement`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/type-placement/type-placement.md) | `export type Trip` in `lib/trip.ts` | `types/trip.ts` |
| [`shared-component-names`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/shared-component-names/shared-component-names.md) | `Card.tsx` used by two files | `Card.shared.tsx` |
| [`single-use-file-grouping`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/single-use-file-grouping/single-use-file-grouping.md) | `Logo.tsx` next to `Header.tsx`, its only user | `header/Header.tsx` and `header/Logo.tsx` |
| [`concern-folder-size`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/concern-folder-size/concern-folder-size.md) | `components/load/` holding only `Spinner.tsx` | `components/Spinner.tsx` |
| [`kind-file-names`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/kind-file-names/kind-file-names.md) | File names that break the patterns you set in `kindFiles` | `use-cart.ts`, `cart-item.model.ts` |
| [`no-anonymous-default-export`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-anonymous-default-export/no-anonymous-default-export.md) | `export default () => <main />` | `export default function Page()` |

### `components`, `models` and `naming`

`components` needs `react`, and in ESLint `typescript-eslint`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`main-component-first`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/main-component-first/main-component-first.md) | A helper above `UserCard` in `UserCard.tsx`, or a second exported component | `UserCard` first, small helpers below |
| [`props-above-component`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/props-above-component/props-above-component.md) | `function UserCard({ name }: { name: string })` | `type Props` directly above, then `({ name }: Props)` |
| [`no-inline-type-operators`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-inline-type-operators/no-inline-type-operators.md) | `type Cell<T> = T extends Date ? string : T` in a component file | Move it to `types/` |
| [`model-namespace-import`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/model-namespace-import/model-namespace-import.md) | `import { isAdult } from "@/models/user.model"` | `import * as userModel from "@/models/user.model"` |
| [`no-model-classes`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-model-classes/no-model-classes.md) | `class User { isAdult() {} }` in `user.model.ts` | `export function isAdult(user: User)` |
| [`identifier-casing`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/identifier-casing/identifier-casing.md) | `const MAX_RETRIES = 3`, `type user_id = string` | `maxRetries`, `UserId` |

### `designSystem`

Needs `tailwindcss`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`prefer-ui-primitives`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/prefer-ui-primitives/prefer-ui-primitives.md) | `<button>` when `components/ui/button.tsx` exists | `<Button>` |
| [`classes-to-component`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/classes-to-component/classes-to-component.md) | `<div className="overflow-y-auto">` | `<ScrollArea>` |
| [`icon-button-tooltip`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/icon-button-tooltip/icon-button-tooltip.md) | `<Button aria-label="Close"><IconX /></Button>` | `<IconButton tooltip="Close"><IconX /></IconButton>` |
| [`icon-size-classes`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/icon-size-classes/icon-size-classes.md) | `<IconCheck size={20} />` | `<IconCheck className="size-5" />` |

With `@shadcn/lint` installed, also `text-red-500`, `w-[13px]`, inline styles and unknown classes.

### `namedValues` and `maintaining`

`namedValues` needs, in ESLint: `typescript-eslint`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`no-literal-comparison`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-comparison/no-literal-comparison.md) | `trip.status === "draft"` | `trip.status === statuses.draft` |
| [`named-conditions`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/named-conditions/named-conditions.md) | `if (count > limit) stop()` | `const isOverLimit = count > limit` |
| [`no-literal-duration`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-duration/no-literal-duration.md) | `setTimeout(close, 3000)` | `setTimeout(close, durations.toast)` |
| [`no-literal-http-status`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-http-status/no-literal-http-status.md) | `Response.json(body, { status: 404 })` | `{ status: httpStatus.notFound }` |
| [`no-literal-offset`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-offset/no-literal-offset.md) | `<motion.div initial={{ y: 12 }} />` | `initial={{ y: offsets.rise }}` |
| [`no-process-env`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-process-env/no-process-env.md) | `process.env.API_URL` | One environment module that validates it |
| [`no-raw-fetch`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-raw-fetch/no-raw-fetch.md) | `fetch("/api/users")` | One API client module |
| [`no-console`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-console/no-console.md) | `console.error(error)` | `logger.error(error)` |
| [`preferred-apis`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/preferred-apis/preferred-apis.md) | Imports, calls and props you list | The replacement you name |
| [`no-redundant-comments`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-redundant-comments/no-redundant-comments.md) | `// const total = 1;`, `// get the user` above `getUser()` | No comment, or one that says why |

Also every number except `0`, `1` and `-1` without a name.

### `modularCode` and `modernSyntax`

`modernSyntax` needs, in ESLint: `eslint-plugin-unicorn`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`cognitive-complexity`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/cognitive-complexity/cognitive-complexity.md) | Functions that score above 10 | Smaller functions |
| [`no-else-after-guard`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-else-after-guard/no-else-after-guard.md) | `if (free) { return 0; } else { return price; }` | `if (free) return 0; return price;` |
| [`no-param-mutation`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-param-mutation/no-param-mutation.md) | `Object.assign(options, { retries: 3 })` on a parameter | `{ ...options, retries: 3 }` |
| [`no-accumulating-spread`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-accumulating-spread/no-accumulating-spread.md) | `users.reduce((all, user) => ({ ...all, [user.id]: user }), {})` | `Object.fromEntries(users.map((user) => [user.id, user]))` |

Limits: nesting 3, parameters 4, function 100 lines, file 300 lines. Also nested ternaries, reassigned parameters, `replace(/a/g, b)` where `replaceAll` works, and repeated `includes` on an array where a `Set` works.

### `meta`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`root-config-without-rules`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/root-config-without-rules/root-config-without-rules.md) | `rules: { … }` in `oxlint.config.ts` or `eslint.config.ts` | Rules in named files, added with `extends` |
| [`no-unjustified-disable`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-unjustified-disable/no-unjustified-disable.md) | `/* eslint-disable */`, `// eslint-disable-next-line no-console` | `// eslint-disable-next-line no-console -- the CLI prints its result` |

### `tests`

| Rule | Blocked | Instead |
| ---- | ------- | ------- |
| [`no-hollow-tests`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-hollow-tests/no-hollow-tests.md) | `it.only(…)`, `it.skip(…)`, a test without an assertion | A test that runs and can fail |

Works for Vitest, Jest, `bun:test`, `node:test` and Playwright. In test files it also turns off the rules on names, sizes and access points, so `expect(total).toBe(42)` is fine.

## Configure

`false` turns a preset off. `true` or an object with options for its rules turns on all of it, also without `style`:

```ts
tstr({
  structure: false,
  modularCode: { maxComplexity: 15 },
  maintaining: { "no-process-env": { allowedFiles: ["src/config/env.ts"] } },
});
```

[Configuration](https://github.com/Tryferos/linter/blob/main/packages/linter/docs/configuration.md) lists every option, the folder layout, generated code, overrides and how to use single presets.

Unused files, exports and dependencies need the whole project rather than one file at a time. Run [Knip](https://knip.dev) next to the linter for those.

Requires Node ≥ 22 and oxlint ≥ 1.96 or ESLint 9/10. ESM only.
