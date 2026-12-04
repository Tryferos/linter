# @tstr/linter

## 0.6.0

### Minor Changes

- [`7f58c32`](https://github.com/Tryferos/linter/commit/7f58c328b2e08074a6ca334ee9bcb8315a2d9d17) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `icon-button-tooltip` rule to the `design-system` preset. It reports buttons that show an icon without text and have no tooltip. Name your own components with `buttons`, `tooltips` and `tooltipProp`.

- [`c3da9ec`](https://github.com/Tryferos/linter/commit/c3da9ec655ec40dee2066c6e946612d1728460e4) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `icon-size-classes` rule to the `design-system` preset. It reports a `size` prop on icons, such as `<IconCheck size={20} />`. `IconButton` is skipped by default; change that with `ignoredComponents`.

## 0.5.0

### Minor Changes

- [`830fa92`](https://github.com/Tryferos/linter/commit/830fa9235b85196333faece81b87422ebbcf1842) Thanks [@Tryferos](https://github.com/Tryferos)! - **Breaking:** presets are now functions. Write `extends: [types()]` instead of `extends: [types]` in oxlint, and `...types()` instead of `...types` in ESLint.
  
  Presets accept typed options, such as `maintaining({ "no-literal-duration": { allowedFiles: ["motion.tokens.ts"] } })` and `modularCode({ maxParams: 4 })`.

- [`fa539c2`](https://github.com/Tryferos/linter/commit/fa539c29186a933e3779af0ef13069503756d5df) Thanks [@Tryferos](https://github.com/Tryferos)! - `modular-code` no longer enables `complexity`. `sonarjs/cognitive-complexity` limits complexity alone, so a `switch` counts as 1 and `?.` and `??` count as 0.

## 0.4.0

### Minor Changes

- [`f3c6564`](https://github.com/Tryferos/linter/commit/f3c656402db5f64035c023bdd696c93f16389dc3) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `structure` preset for oxlint and ESLint with the `file-kind-placement`, `concern-folder-size`, `single-use-file-grouping` and `shared-component-names` rules. They check where files live and how they are named inside `src`; change the folder with `sourceRoot`.

## 0.3.1

### Patch Changes

- [`894a58d`](https://github.com/Tryferos/linter/commit/894a58df888186544a5f6e61e5ec67a681c5f478) Thanks [@Tryferos](https://github.com/Tryferos)! - Stop the `strict-types` preset from requiring `Record`, which the `types` preset bans. `consistent-indexed-object-style` is now left to the project.

## 0.3.0

### Minor Changes

- [`b9244c4`](https://github.com/Tryferos/linter/commit/b9244c46abc91e00920ec775c7aeef28057ef296) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `components` preset for oxlint and ESLint with the `main-component-first`, `props-above-component` and `no-inline-type-operators` rules. They check `.tsx` files in `components` folders; change the folders with `componentFolders`. shadcn's `components/ui` is skipped by default; change that with `ignoredFolders`.

- [`0a478b6`](https://github.com/Tryferos/linter/commit/0a478b6ec1f15d6d6622a3a579a9b5d55a25bdb3) Thanks [@Tryferos](https://github.com/Tryferos)! - Add presets that configure built-in and third-party rules for oxlint and ESLint: `strict-types`, `explicit-behavior`, `modern-syntax`, `modular-code`, `named-values` and `react-compiler`. The plugins they use are optional peer dependencies, listed per preset in the README.

- [`fa89b43`](https://github.com/Tryferos/linter/commit/fa89b43ee5c0181344f6b61ef5502aed22eccca4) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `scroll-area-only` rule to the `design-system` preset. It reports `overflow-auto` and `overflow-scroll` classes outside `components/ui`.

- [`b1aafd7`](https://github.com/Tryferos/linter/commit/b1aafd792b293129a545d1734586f61a811f100a) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `allowedFiles` option to `no-literal-duration`, so the shared module that defines the durations is not reported.

- [`defb15c`](https://github.com/Tryferos/linter/commit/defb15ceaf24feddec76deedcbdb7bafebf47fba) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `models` preset for oxlint and ESLint with the `model-namespace-import` and `no-model-classes` rules for `models/**/*.model.ts` files.

- [`e132ce4`](https://github.com/Tryferos/linter/commit/e132ce40694999675321f1f19912aab49e039273) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `naming` preset for oxlint and ESLint with the `identifier-casing` rule: camelCase or PascalCase for values, PascalCase for types.

- [`5604cd6`](https://github.com/Tryferos/linter/commit/5604cd6f9e37208f46e4328e78f7a5bb54d86064) Thanks [@Tryferos](https://github.com/Tryferos)! - Add intent presets for oxlint (`@tstr/linter/oxlint/*`) and ESLint (`@tstr/linter/eslint/*`): `types`, `maintaining`, `meta` and `design-system`. `design-system` enables every `@shadcn/lint` rule and needs `@shadcn/lint` installed.

- [`d47f07e`](https://github.com/Tryferos/linter/commit/d47f07e0d5122cac35099a60aa3dbe87ff722e21) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `bannedKeys` option to `root-config-without-rules`, to also report top-level keys such as `overrides` and `jsPlugins` in the root config.

## 0.2.0

### Minor Changes

- [`a0593c9`](https://github.com/Tryferos/linter/commit/a0593c97770db3e71da05bfc9e8c862f578d8abf) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `no-enum`, `no-literal-duration`, `no-literal-http-status`, `no-process-env`, `no-raw-fetch` and `no-type-casts` rules.

## 0.1.0

### Minor Changes

- [`3d33e0e`](https://github.com/Tryferos/linter/commit/3d33e0eb883c69b1b4f542ee1c3cc053e4ac6d86) Thanks [@Tryferos](https://github.com/Tryferos)! - First release: `no-utility-types` and `root-config-without-rules` rules, usable as an oxlint JS plugin or ESLint plugin.
