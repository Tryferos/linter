# tstr linter

Opinionated lint rules and presets for TypeScript, React and Tailwind codebases. One plugin runs in **Bun**, **oxlint** and **ESLint**.

| Package | Description |
| ------- | ----------- |
| [`@tstr/linter`](packages/linter) | Rules, presets and the `tstr()` config, for Bun, oxlint and ESLint |
| [`@tstr/cli`](packages/cli) | Interactive setup (unreleased) |

For Bun 1.5 or later, use [the Bun preset](packages/linter/docs/configuration.md#bun-15) with the built-in linter.

## Quick start

```sh
bun add -d @tstr/linter oxlint
```

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { tstr } from "@tstr/linter/oxlint";

export default defineConfig(tstr());
```

`tstr()` reads `package.json`, `tsconfig.json` and `components.json`, then turns on every preset the project can run, such as React rules with `react` and design-system rules with `tailwindcss`. Pass `false` to turn a preset off, or options to configure it. For ESLint, use `export default await tstr()` from `@tstr/linter/eslint`.

The [configuration reference](packages/linter/docs/configuration.md) covers the presets, options, layout and vendored code, and the [package README](packages/linter/README.md#what-it-blocks) lists every rule.

## Rules

32 rules, each grouped under the preset that turns it on. Every rule runs in both oxlint and ESLint.

| Preset | Rule | Description |
| ------ | ---- | ----------- |
| `types` | [`no-enum`](packages/linter/src/rules/no-enum/no-enum.md) | Disallow TypeScript enums; use `as const` objects or unions |
| `types` | [`no-type-casts`](packages/linter/src/rules/no-type-casts/no-type-casts.md) | Disallow `as` / `<T>` type assertions |
| `types` | [`no-utility-types`](packages/linter/src/rules/no-utility-types/no-utility-types.md) | Disallow TypeScript utility types; declare explicit types |
| `naming` | [`identifier-casing`](packages/linter/src/rules/identifier-casing/identifier-casing.md) | Require camelCase or PascalCase for values, PascalCase for types |
| `maintaining` | [`no-literal-duration`](packages/linter/src/rules/no-literal-duration/no-literal-duration.md) | Disallow numeric duration literals; use shared named durations |
| `maintaining` | [`no-literal-offset`](packages/linter/src/rules/no-literal-offset/no-literal-offset.md) | Disallow numeric animation offsets like `{ y: 12 }`; use shared named offsets |
| `maintaining` | [`no-literal-http-status`](packages/linter/src/rules/no-literal-http-status/no-literal-http-status.md) | Disallow numeric HTTP status literals; use shared named constants |
| `maintaining` | [`no-process-env`](packages/linter/src/rules/no-process-env/no-process-env.md) | Disallow `process.env` / `import.meta.env` outside the environment module, and defaults inside it |
| `maintaining` | [`no-raw-fetch`](packages/linter/src/rules/no-raw-fetch/no-raw-fetch.md) | Disallow global `fetch` outside the API client module |
| `named-values` | [`no-literal-comparison`](packages/linter/src/rules/no-literal-comparison/no-literal-comparison.md) | Disallow comparing against string literals; compare against a named value |
| `named-values` | [`named-conditions`](packages/linter/src/rules/named-conditions/named-conditions.md) | Require comparisons in an `if` to be named first, except `null`, `undefined` and empty-length guards |
| `explicit-behavior` | [`list-item-children`](packages/linter/src/rules/list-item-children/list-item-children.md) | Require the children of `<ul>` and `<ol>` to be `<li>`, in every branch of an item component |
| `explicit-behavior` | [`listener-teardown`](packages/linter/src/rules/listener-teardown/listener-teardown.md) | Require functions that add a global listener or start an interval to offer a way to stop it |
| `explicit-behavior` | [`no-duplicate-sibling-keys`](packages/linter/src/rules/no-duplicate-sibling-keys/no-duplicate-sibling-keys.md) | Disallow the same `key` on two elements written next to each other |
| `explicit-behavior` | [`no-side-effect-imports`](packages/linter/src/rules/no-side-effect-imports/no-side-effect-imports.md) | Require every import to bind a name, except stylesheets |
| `explicit-behavior` | [`no-silent-catch`](packages/linter/src/rules/no-silent-catch/no-silent-catch.md) | Disallow `.catch` handlers that drop the error, like `.catch(() => undefined)` |
| `modular-code` | [`no-param-mutation`](packages/linter/src/rules/no-param-mutation/no-param-mutation.md) | Disallow `Object.assign` and similar calls that change a parameter |
| `components` | [`main-component-first`](packages/linter/src/rules/main-component-first/main-component-first.md) | Start component files with the component they are named after, export no other component, keep helpers small, keep JSX out of variables |
| `components` | [`no-inline-type-operators`](packages/linter/src/rules/no-inline-type-operators/no-inline-type-operators.md) | Disallow conditional and mapped types in component files |
| `components` | [`props-above-component`](packages/linter/src/rules/props-above-component/props-above-component.md) | Destructure component props, with their named type directly above |
| `models` | [`model-namespace-import`](packages/linter/src/rules/model-namespace-import/model-namespace-import.md) | Import and use models as a namespace named after the file |
| `models` | [`no-model-classes`](packages/linter/src/rules/no-model-classes/no-model-classes.md) | Disallow classes in model files; write plain functions |
| `structure` | [`concern-folder-size`](packages/linter/src/rules/concern-folder-size/concern-folder-size.md) | Require at least two files and a sibling for a concern folder |
| `structure` | [`file-kind-placement`](packages/linter/src/rules/file-kind-placement/file-kind-placement.md) | Keep components, hooks, functions and values in the folder of their kind |
| `structure` | [`no-hook-imports`](packages/linter/src/rules/no-hook-imports/no-hook-imports.md) | Disallow importing hooks into `lib` and `data` files |
| `structure` | [`module-boundaries`](packages/linter/src/rules/module-boundaries/module-boundaries.md) | Let each layer import only itself and lower layers, and features only through their entry |
| `structure` | [`shared-component-names`](packages/linter/src/rules/shared-component-names/shared-component-names.md) | Require `.shared.tsx` on components used by two or more files |
| `structure` | [`single-use-file-grouping`](packages/linter/src/rules/single-use-file-grouping/single-use-file-grouping.md) | Group a file used only by one sibling into a folder with it |
| `design-system` | [`classes-to-component`](packages/linter/src/rules/classes-to-component/classes-to-component.md) | Disallow classes a design system component replaces, like `overflow-auto` for the scroll area |
| `design-system` | [`icon-button-tooltip`](packages/linter/src/rules/icon-button-tooltip/icon-button-tooltip.md) | Require a tooltip on buttons that show an icon without text |
| `design-system` | [`icon-size-classes`](packages/linter/src/rules/icon-size-classes/icon-size-classes.md) | Disallow the `size` prop on icons; use a `size-*` class |
| `meta` | [`root-config-without-rules`](packages/linter/src/rules/root-config-without-rules/root-config-without-rules.md) | Disallow inline rules in the root lint config; extend intent-named files |

The presets also configure built-in and third-party rules, such as typescript-eslint's strict rules and complexity limits. See [Presets](packages/linter/docs/configuration.md#presets).

## Development

```sh
bun install
bun run check          # TS 7 typecheck, rule completeness, tests
bun test               # same tests under Bun
bun run build
bun run mutate [files] # Stryker mutation testing on rules and utils
```

Each rule lives in `packages/linter/src/rules/<rule>/` as `<rule>.ts`, `<rule>.test.ts` (cases run through both oxlint's and ESLint's RuleTester), and `<rule>.md`. Presets live in `packages/linter/src/presets/`, with one wrapper per linter in `presets/linters/{oxlint,eslint}/`. Example projects for `tstr()` are in `packages/linter/fixtures/projects/`.

Commits follow [AGENTS.md](AGENTS.md).

## Releasing

Uses [changesets](https://github.com/changesets/changesets). Run `bunx changeset` with each user-facing change. On `main`, the release workflow opens a "Version Packages" PR; merging it publishes to npm.
