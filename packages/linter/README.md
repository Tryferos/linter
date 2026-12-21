# @tstr/linter

Opinionated lint rules for TypeScript codebases. One plugin runs in **Bun**, **oxlint** and **ESLint**.

## Install

```sh
bun add -d @tstr/linter oxlint
# design-system preset: also add @shadcn/lint
```

## Bun 1.5

Install `@tstr/linter` with `bun add -d @tstr/linter`. Bun reads the Oxlint config format directly, so the filename stays the same.

```ts
// oxlint.config.ts
import { tstr } from "@tstr/linter/bun";

export default tstr();
```

Run `bun lint --no-script` to bypass any existing lint script. Use `bun lint --no-script --doctor` to inspect native and plugin rules.

The Bun preset uses the same project detection, layout, vendored files and preset options as oxlint. It enables type-aware rules by default without installing `oxlint` or `oxlint-tsgolint`. Pass `strictTypes: false` to opt out. Bun 1.5 lacks `typescript/no-unsafe-class-instance-assignment` and the patched Effect integration. Keep oxlint if you rely on either check.

## One config

`tstr()` extends every preset that fits the project and sets up the rest from files the project already has:

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { tstr } from "@tstr/linter/oxlint";

export default defineConfig(tstr());
```

```ts
// eslint.config.ts
import { tstr } from "@tstr/linter/eslint";

export default await tstr();
```

| Read from | Sets |
| --------- | ---- |
| `package.json` | Which presets are on (see below), the oxlint `react`, `jsx-a11y` and `nextjs` plugins, ESLint's `eslint-config-next/core-web-vitals` when the project depends on `eslint-config-next`, Effect's oxlint `strict` preset when it depends on `effect` (its `import/no-anonymous-default-export` is left to `tstr/no-anonymous-default-export`), and ignores for generated files (`next-env.d.ts`, `convex/_generated/**`) |
| `tsconfig.json` or `tsconfig.app.json` `paths` | `layout.aliases`, and `layout.sourceRoot` from the `@/` alias (otherwise `src` if it exists, else the project root) |
| `components.json` `aliases.ui` | `layout.vendored` |

A preset with extra packages is on only when the project depends on them:

| Preset | oxlint needs | ESLint needs |
| ------ | ------------ | ------------ |
| `strictTypes` | `oxlint-tsgolint` | `typescript-eslint` |
| `components` | `react` | `react`, `typescript-eslint`, plus `eslint-plugin-react-refresh` for `only-export-components` |
| `designSystem` | `tailwindcss`, plus `@shadcn/lint` for its shadcn rules | same |
| `reactCompiler` | `babel-plugin-react-compiler` | `babel-plugin-react-compiler` |
| `reactEffects` | `react`, `eslint-plugin-react-you-might-not-need-an-effect` | `react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-you-might-not-need-an-effect` |
| `explicitBehavior`, `modernSyntax`, `namedValues` | nothing | their plugin from the tables below |

`designSystem` without `@shadcn/lint` keeps its own rules (`classes-to-component`, `icon-button-tooltip`, `icon-size-classes`, `prefer-ui-primitives`); pass `designSystem: { shadcn: true }` or `false` to decide yourself. The other presets are always on. Vendored files keep only the rules that catch bugs, and in oxlint also skip the category rules that shadcn components break on purpose, like `jsx-a11y/click-events-have-key-events`.

Everything can be changed. `false` turns a preset off, `true` turns it on, and options turn it on with those options:

```ts
export default defineConfig(
  tstr({
    layout: { vendored: ["components/ui", "lib/highlighter.tsx"] },
    ignorePatterns: [".claude/**"],
    structure: { "module-boundaries": { allowUnlayered: false } },
    designSystem: { "no-restyle": { allow: ["layout"] } },
    reactCompiler: false,
    extends: [ownOverrides],
  }),
);
```

| Option | Default |
| ------ | ------- |
| `cwd` | `process.cwd()`, where the config files are read |
| `layout` | the detected layout; the keys you pass win (see [Layout](#layout)) |
| `ignorePatterns` | added to the generated files above |
| `next` | ESLint only: adds `eslint-config-next/core-web-vitals` before the presets, so they win; on when the project depends on `eslint-config-next`. Its warnings become errors, and the rules that TypeScript, React 19 or the presets cover are off: `react-hooks/incompatible-library`, `react-hooks/unsupported-syntax`, `react/display-name`, `react/jsx-no-undef`, `react/jsx-uses-react`, `react/jsx-uses-vars`, `react/no-find-dom-node`, `react/no-is-mounted`, `react/no-render-return-value`, `react/no-string-refs`, `react/require-render-return`, and with `structure` on `import/no-anonymous-default-export`. Vendored files skip its `jsx-a11y` rules and its style rules (`no-img-element`, `no-css-tags`, `no-page-custom-font`, `google-font-display`, `google-font-preconnect`) |
| `effect` | oxlint only: extends Effect's `strict` preset from `@effect/tsgo` (every rule an error) after the presets, and turns on `typeAware`; on when the project depends on `effect` and `@effect/tsgo` resolves from it. Its `effecttsgo` rules need oxlint patched with `effect-tsgo patch --oxlint` |
| `categories` | oxlint only: `correctness` and `suspicious` as errors; the keys you pass win |
| `extends` | your own configs, added after the presets so they win |
| one key per preset, in camelCase | detected as above |

The result is a plain config, so you can also change it before you export it. For full control, extend the presets yourself, as below.

## Presets

Each preset is a function that covers one concern. Extend the ones you want; anything you don't import is never loaded.

| Preset | Enables | Extra install |
| ------ | ------- | ------------- |
| `types` | `no-type-casts`, `no-utility-types`, `no-enum` | none |
| `naming` | `identifier-casing` | none |
| `maintaining` | `no-literal-http-status`, `no-literal-duration`, `no-literal-offset`, `no-process-env`, `no-raw-fetch`, `no-console`, `preferred-apis` | none |
| `meta` | `root-config-without-rules` | none |
| `components` | `main-component-first`, `props-above-component`, `no-inline-type-operators`, object types declared with `type`, `only-export-components` (constants and, with `framework: "next"`, Next's route exports allowed; off in vendored, story and test files, and in the entries of isolated modules) | ESLint: `typescript-eslint`, `eslint-plugin-react-refresh` unless `reactRefresh: false` |
| `models` | `model-namespace-import`, `no-model-classes` | none |
| `structure` | `file-kind-placement`, `kind-file-names`, `concern-folder-size`, `single-use-file-grouping`, `shared-component-names`, `type-placement`, `module-boundaries`, `no-hook-imports`, `no-barrel-file`, `no-anonymous-default-export`, `no-import-cycle` | none |
| `design-system` | every [`@shadcn/lint`](https://github.com/shadcn-ui/lint) rule (Tailwind v4 design-system checks), `classes-to-component`, `icon-button-tooltip`, `icon-size-classes`, `prefer-ui-primitives` | `@shadcn/lint`, unless `shadcn: false` |

These presets mostly configure built-in and third-party rules:

| Preset | Enables | Extra install (oxlint) | Extra install (ESLint) |
| ------ | ------- | ---------------------- | ---------------------- |
| `strict-types` | typescript-eslint's `strictTypeChecked` and `stylisticTypeChecked` rules, no unsafe type assertions, no `void` expressions, `import type` for type-only imports, exhaustive `switch` over unions, a compare function in sorts, booleans in conditions | `oxlint-tsgolint` | `typescript-eslint` |
| `explicit-behavior` | `===` only, explicit `type` on every `<button>`, `no-side-effect-imports`, `no-silent-catch`, `list-item-children`, `listener-teardown`, `no-duplicate-sibling-keys`, no array index as `key` | none | `@eslint-react/eslint-plugin` |
| `modern-syntax` | property shorthand, `replaceAll`, `Set` for membership checks, `no-accumulating-spread` | none | `eslint-plugin-unicorn` |
| `modular-code` | limits on cognitive complexity (10, `cognitive-complexity`: a `switch` counts as 1 and its cases add no nesting), nesting (3), parameters (4), file length (300) and function length (100), no nested ternaries, `no-else-after-guard`, no parameter reassignment, `no-param-mutation` | none | none |
| `named-values` | no magic numbers except `0`, `1` and `-1`, `no-literal-comparison`, `named-conditions` | none | `typescript-eslint` |
| `react-compiler` | no `useMemo`, `useCallback` or `memo` imports from React | none | none |
| `react-effects` | every rule of [`eslint-plugin-react-you-might-not-need-an-effect`](https://github.com/nickjvandyke/eslint-plugin-react-you-might-not-need-an-effect), `set-state-in-effect`, `exhaustive-deps`, `no-restricted-effect-calls` | `eslint-plugin-react-you-might-not-need-an-effect` | `eslint-plugin-react-you-might-not-need-an-effect`, `eslint-plugin-react-hooks` |

- `strict-types` is type-aware, so it needs a `tsconfig.json` that covers the linted files. It leaves `consistent-type-definitions` (`type` or `interface`) and `consistent-indexed-object-style` (`Record` or index signature) to you; the `components` preset picks `type`, which `props-above-component` needs, and the `types` preset bans `Record`.
- `react-compiler` uses `no-restricted-imports`. Setting that rule again in your own config replaces the preset's list instead of adding to it.

### oxlint

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import types from "@tstr/linter/oxlint/types";
import naming from "@tstr/linter/oxlint/naming";
import maintaining from "@tstr/linter/oxlint/maintaining";
import meta from "@tstr/linter/oxlint/meta";
import components from "@tstr/linter/oxlint/components";
import models from "@tstr/linter/oxlint/models";
import structure from "@tstr/linter/oxlint/structure";
import designSystem from "@tstr/linter/oxlint/design-system";

export default defineConfig({
  extends: [types(), naming(), maintaining(), meta(), components(), models(), structure(), designSystem()],
});
```

### ESLint

```ts
// eslint.config.ts
import tseslint from "typescript-eslint";
import types from "@tstr/linter/eslint/types";
import naming from "@tstr/linter/eslint/naming";
import maintaining from "@tstr/linter/eslint/maintaining";
import meta from "@tstr/linter/eslint/meta";
import components from "@tstr/linter/eslint/components";
import models from "@tstr/linter/eslint/models";
import structure from "@tstr/linter/eslint/structure";
import designSystem from "@tstr/linter/eslint/design-system";

export default [
  { files: ["**/*.ts", "**/*.tsx"], languageOptions: { parser: tseslint.parser } },
  ...types(),
  ...naming(),
  ...maintaining(),
  ...meta(),
  ...components(),
  ...models(),
  ...structure(),
  ...designSystem(),
];
```

### Options

Pass a rule's options to its preset, under the rule's name. Everything you leave out keeps its default, and your editor lists what each preset accepts:

```ts
maintaining({
  "no-literal-duration": { allowedFiles: ["src/data/motion.tokens.ts"] },
  "no-literal-offset": { allowedFiles: ["src/data/motion.tokens.ts"] },
  "no-process-env": { allowedFiles: ["src/config/env.ts"] },
});
```

| Preset | Options |
| ------ | ------- |
| `types` | `no-type-casts`, `no-utility-types` |
| `naming` | `identifier-casing` |
| `maintaining` | `no-console`, `no-literal-duration`, `no-literal-http-status`, `no-literal-offset`, `no-process-env`, `no-raw-fetch`, `preferred-apis` |
| `meta` | `root-config-without-rules` |
| `components` | `main-component-first`, `no-inline-type-operators`, `props-above-component`, and `reactRefresh` (ESLint) |
| `structure` | `concern-folder-size`, `file-kind-placement`, `kind-file-names`, `module-boundaries`, `no-anonymous-default-export`, `no-barrel-file`, `no-hook-imports`, `no-import-cycle`, `shared-component-names`, `single-use-file-grouping`, `type-placement` |
| `explicit-behavior` | `no-side-effect-imports` |
| `design-system` | `classes-to-component`, `icon-button-tooltip`, `icon-size-classes`, `prefer-ui-primitives` and every [`@shadcn/lint`](https://github.com/shadcn-ui/lint) rule, such as `no-restyle` |
| `modular-code` | `maxComplexity`, `maxDepth`, `maxNestedCallbacks`, `maxParams`, `maxLinesPerFile`, `maxLinesPerFunction` |
| `named-values` | `ignore`, the numbers allowed without a name, and `no-literal-comparison` |
| `react-effects` | `no-restricted-effect-calls` |

The other presets take no options. Each rule's page below describes its own.

### Layout

Rules that read folders share one `layout`. Define it once and pass it to `structure`, `components` and `design-system`; options passed for a single rule still win:

```ts
// lint/layout.ts
import { defineLayout } from "@tstr/linter/layout";

export const layout = defineLayout({
  sourceRoot: "src",
  aliases: { "@/": "src" },
  componentFolders: ["components"],
  vendored: ["components/ui", "lib/highlighter.tsx"],
});

// oxlint.config.ts
extends: [structure({ layout }), components({ layout }), designSystem({ layout })],
```

| Key | Default | Read by |
| --- | ------- | ------- |
| `sourceRoot` | `"src"` | `concern-folder-size`, `file-kind-placement`, `kind-file-names`, `module-boundaries`, `no-barrel-file`, `no-hook-imports`, `no-import-cycle`, `shared-component-names`, `single-use-file-grouping`, `type-placement` |
| `aliases` | `@/` points to `sourceRoot` | `module-boundaries`, `no-hook-imports`, `no-import-cycle`, `shared-component-names`, `single-use-file-grouping` |
| `componentFolders` | `["components"]` | `main-component-first`, `no-inline-type-operators`, `props-above-component`, `shared-component-names` |
| `kinds` | `{ components, hooks, lib, data }` | `file-kind-placement`, `no-hook-imports` (as `folders`) |
| `kindFolders` | every kind folder | `concern-folder-size`, `single-use-file-grouping` |
| `kindFiles` | none | `kind-file-names` |
| `vendored` | `["components/ui"]` | every rule with `ignoredFolders` |
| `layers` | shared → ui → components → features → app | `module-boundaries`, `no-barrel-file`, `only-export-components` |
| `framework` | none; `tstr()` sets `"next"` when the project depends on `next` | `only-export-components` |

`vendored` lists folders and files of code that follows someone else's conventions, such as shadcn components. An entry matches whole path segments anywhere in the path, so `components/ui` matches `src/components/ui/button.tsx`.

### Vendored code

`vendored(layout, presets)` turns off the rules of `presets` in the layout's `vendored` files, so generated code keeps its own style while the presets you leave out still check it. Rules that catch bugs stay on: `no-unused-vars`, `shadcn/no-unknown-classes`, `module-boundaries`, `eqeqeq`, the button type rule, `no-side-effect-imports`, `list-item-children`, `listener-teardown` and `no-duplicate-sibling-keys`. `tstr()` relaxes `explicit-behavior` this way too, so vendored lists can key by index:

```ts
// oxlint.config.ts
import { vendored } from "@tstr/linter/oxlint/vendored";

export default defineConfig({
  extends: [
    strictTypes(),
    naming(),
    modularCode(),
    designSystem({ layout }),
    vendored(layout, [strictTypes(), naming(), modularCode()]),
  ],
});
```

In ESLint, `vendored` from `@tstr/linter/eslint/vendored` takes the presets' config arrays: `...vendored(layout, [strictTypes(), naming()])`. Put it after the presets it relaxes.

### Overrides

To relax single rules for some files, use `overrides` in oxlint or a config object with `files` in ESLint:

```ts
// lint/ui-components.ts
export const uiComponents = {
  overrides: [{ files: ["src/components/ui/**"], rules: { "no-magic-numbers": "off", "max-lines": "off" } }],
};
```

In oxlint, order and placement matter:

- Extend override files **after** the presets they change. A preset extended later resets earlier rule options to its defaults. ESLint keeps them either way.
- Put `settings` (e.g. `settings.shadcn` for `design-system`) in the root config. oxlint ignores `settings` inside extended configs. ESLint accepts them in any config object.

```ts
// oxlint.config.ts
export default defineConfig({
  extends: [designSystem(), uiComponents],
  settings: { shadcn: { ui: "@/components/ui" } },
});
```

### Without presets

The plugin can also be wired manually: `jsPlugins: ["@tstr/linter"]` in oxlint, or `plugins: { tstr }` with `import tstr from "@tstr/linter"` in ESLint, then enable rules individually.

## Rules

| Rule | Description | oxlint | ESLint |
| ---- | ----------- | :----: | :----: |
| [`cognitive-complexity`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/cognitive-complexity/cognitive-complexity.md) | Limit the cognitive complexity of each function; a `switch` counts as 1 and its cases add no nesting | ✅ | ✅ |
| [`classes-to-component`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/classes-to-component/classes-to-component.md) | Disallow classes a design system component replaces, like `overflow-auto` for the scroll area | ✅ | ✅ |
| [`concern-folder-size`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/concern-folder-size/concern-folder-size.md) | Require at least two files and a sibling for a concern folder | ✅ | ✅ |
| [`file-kind-placement`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/file-kind-placement/file-kind-placement.md) | Keep components, hooks, functions and values in the folder of their kind | ✅ | ✅ |
| [`icon-button-tooltip`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/icon-button-tooltip/icon-button-tooltip.md) | Require a tooltip on buttons that show an icon without text | ✅ | ✅ |
| [`icon-size-classes`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/icon-size-classes/icon-size-classes.md) | Disallow the `size` prop on icons; use a `size-*` class | ✅ | ✅ |
| [`identifier-casing`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/identifier-casing/identifier-casing.md) | Require a chosen casing for each kind of name | ✅ | ✅ |
| [`kind-file-names`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/kind-file-names/kind-file-names.md) | Require the files in each kind folder to follow its name pattern | ✅ | ✅ |
| [`list-item-children`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/list-item-children/list-item-children.md) | Require the children of `<ul>` and `<ol>` to be `<li>`, in every branch of an item component | ✅ | ✅ |
| [`listener-teardown`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/listener-teardown/listener-teardown.md) | Require functions that add a global listener or start an interval to offer a way to stop it | ✅ | ✅ |
| [`main-component-first`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/main-component-first/main-component-first.md) | Start component files with the component they are named after, export no other component, keep helpers small, keep JSX out of variables | ✅ | ✅ |
| [`model-namespace-import`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/model-namespace-import/model-namespace-import.md) | Import and use models as a namespace named after the file | ✅ | ✅ |
| [`module-boundaries`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/module-boundaries/module-boundaries.md) | Let each layer import only itself and lower layers, and features only through their entry | ✅ | ✅ |
| [`named-conditions`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/named-conditions/named-conditions.md) | Require comparisons in an `if` to be named first, except `null`, `undefined` and empty-length guards | ✅ | ✅ |
| [`no-accumulating-spread`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-accumulating-spread/no-accumulating-spread.md) | Disallow spreading an accumulator into a copy on every iteration | ✅ | ✅ |
| [`no-anonymous-default-export`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-anonymous-default-export/no-anonymous-default-export.md) | Disallow anonymous values as default exports | ✅ | ✅ |
| [`no-barrel-file`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-barrel-file/no-barrel-file.md) | Disallow files that only re-export other modules, except feature entries | ✅ | ✅ |
| [`no-console`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-console/no-console.md) | Disallow `console` outside the logger module | ✅ | ✅ |
| [`no-duplicate-sibling-keys`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-duplicate-sibling-keys/no-duplicate-sibling-keys.md) | Disallow the same `key` on two elements written next to each other | ✅ | ✅ |
| [`no-else-after-guard`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-else-after-guard/no-else-after-guard.md) | Disallow `else` after a block that ends in `return`, `throw`, `continue` or `break` | ✅ | ✅ |
| [`no-enum`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-enum/no-enum.md) | Disallow TypeScript enums; use `as const` objects or unions | ✅ | ✅ |
| [`no-hook-imports`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-hook-imports/no-hook-imports.md) | Disallow importing hooks into `lib` and `data` files, so plain code stays free of React and stores | ✅ | ✅ |
| [`no-import-cycle`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-import-cycle/no-import-cycle.md) | Disallow imports that lead back to the importing file | ✅ | ✅ |
| [`no-inline-type-operators`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-inline-type-operators/no-inline-type-operators.md) | Disallow conditional and mapped types in component files | ✅ | ✅ |
| [`no-literal-comparison`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-comparison/no-literal-comparison.md) | Disallow comparing against string literals; compare against a named value | ✅ | ✅ |
| [`no-literal-duration`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-duration/no-literal-duration.md) | Disallow numeric duration literals; use shared named durations | ✅ | ✅ |
| [`no-literal-http-status`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-http-status/no-literal-http-status.md) | Disallow numeric HTTP status literals; use shared named constants | ✅ | ✅ |
| [`no-literal-offset`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-literal-offset/no-literal-offset.md) | Disallow numeric animation offsets like `{ y: 12 }` in files that import an animation library | ✅ | ✅ |
| [`no-model-classes`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-model-classes/no-model-classes.md) | Disallow classes in model files; write plain functions | ✅ | ✅ |
| [`no-param-mutation`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-param-mutation/no-param-mutation.md) | Disallow `Object.assign` and similar calls that change a parameter, which `no-param-reassign` misses | ✅ | ✅ |
| [`no-process-env`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-process-env/no-process-env.md) | Disallow `process.env` / `import.meta.env` outside the environment module, and defaults inside it | ✅ | ✅ |
| [`no-raw-fetch`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-raw-fetch/no-raw-fetch.md) | Disallow global `fetch` outside the API client module | ✅ | ✅ |
| [`no-restricted-effect-calls`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-restricted-effect-calls/no-restricted-effect-calls.md) | Disallow calls in effects that have a better place, such as data fetching | ✅ | ✅ |
| [`no-side-effect-imports`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-side-effect-imports/no-side-effect-imports.md) | Require every import to bind a name, except stylesheets | ✅ | ✅ |
| [`no-silent-catch`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-silent-catch/no-silent-catch.md) | Disallow `.catch` handlers that drop the error, like `.catch(() => undefined)` | ✅ | ✅ |
| [`no-type-casts`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-type-casts/no-type-casts.md) | Disallow `as` / `<T>` type assertions | ✅ | ✅ |
| [`no-utility-types`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/no-utility-types/no-utility-types.md) | Disallow TypeScript utility types; declare explicit types | ✅ | ✅ |
| [`prefer-ui-primitives`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/prefer-ui-primitives/prefer-ui-primitives.md) | Disallow HTML elements that a UI primitive replaces, like `<button>` when `components/ui` has a `Button` | ✅ | ✅ |
| [`preferred-apis`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/preferred-apis/preferred-apis.md) | Disallow APIs the project replaces with its own, such as a wrapper, a prop or a named value | ✅ | ✅ |
| [`props-above-component`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/props-above-component/props-above-component.md) | Destructure component props, with their named type directly above | ✅ | ✅ |
| [`root-config-without-rules`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/root-config-without-rules/root-config-without-rules.md) | Disallow inline rules in the root lint config; extend intent-named files | ✅ | ✅ |
| [`shared-component-names`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/shared-component-names/shared-component-names.md) | Require `.shared.tsx` on components used by two or more files | ✅ | ✅ |
| [`single-use-file-grouping`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/single-use-file-grouping/single-use-file-grouping.md) | Group a file used only by one sibling into a folder with it | ✅ | ✅ |
| [`type-placement`](https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/type-placement/type-placement.md) | Require types to live in `types/` folders, except one props type per component | ✅ | ✅ |

## Requirements

Node ≥ 22, ESM only. oxlint ≥ 1.96 or ESLint 9/10.
