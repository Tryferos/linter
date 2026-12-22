# @tstr/linter

## 0.27.0

### Minor Changes

- [`162c8da`](https://github.com/Tryferos/linter/commit/162c8da73289eefcfee050423cc5f43b0e3cae13) Thanks [@Tryferos](https://github.com/Tryferos)! - Add five rules, on by default: `no-unjustified-disable` (a disable comment names its rules and says why), `no-swallowed-error` (a `catch` logs, returns or rethrows the error), `no-unvalidated-json` (parsed JSON goes through a schema), `no-redundant-comments` (no commented-out code or comments that repeat the code) and `no-hollow-tests` (no `.only`, `.skip` or test without an assertion). A rethrown error now also needs its `cause`.

- [`499a54c`](https://github.com/Tryferos/linter/commit/499a54c104bb1aa50d1bb0d6835e9956cbb9c47b) Thanks [@Tryferos](https://github.com/Tryferos)! - `no-else-after-guard` and `no-enum` fix what they report where the fix is safe.

- [`b29b9fb`](https://github.com/Tryferos/linter/commit/b29b9fb5680940a4fa214e19daf5191333e2cebb) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `tstr doctor`, which lists the presets that are on, the ones that are off and why, and the compiler options the rules rely on. `tstr()` now names a preset that is off for a missing package on stderr, and finds lint packages in the workspace root and `paths` in extended tsconfigs.

- [`574e5cf`](https://github.com/Tryferos/linter/commit/574e5cf1ef189442805fa3e47f65811ac4544267) Thanks [@Tryferos](https://github.com/Tryferos)! - Projects that lint only with oxlint no longer install ESLint or TypeScript through this package.

- [`c46fddb`](https://github.com/Tryferos/linter/commit/c46fddbf4097643758f9f129ea18c0e55e8c51a7) Thanks [@Tryferos](https://github.com/Tryferos)! - `no-silent-catch` also reports `await load().catch(() => null)` when the result is kept, like `no-swallowed-error` does for `catch { return null; }`.

- [`d5a8a59`](https://github.com/Tryferos/linter/commit/d5a8a59459c080b214ba7159d16743b1fbca47d9) Thanks [@Tryferos](https://github.com/Tryferos)! - `no-param-mutation` also reports `push`, `sort`, `set` and other methods that change a parameter, and `no-raw-fetch` ignores a `fetch` the file declares or imports. `named-conditions` allows conditions that narrow a type.

- [`730d882`](https://github.com/Tryferos/linter/commit/730d882f57099138764bb339b7b01857ab4ebb03) Thanks [@Tryferos](https://github.com/Tryferos)! - `tstr()` runs only the rules that find bugs. Pass `style: true` to keep the ones on names, folder layout, literals, sizes and access points, or turn on single presets, like `naming: true`. Until you pass `style`, a notice on stderr says that these rules are off.

- [`b59eea2`](https://github.com/Tryferos/linter/commit/b59eea2cbd5179b58570ce6130b1d190bb2db51e) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `tests` preset. It turns on `no-hollow-tests` in test files, and turns off the rules on magic numbers, names, file and function length, `fetch`, `process.env`, type casts, dropped promise errors and unvalidated JSON there.

- [`b976f6e`](https://github.com/Tryferos/linter/commit/b976f6e670b01e6cc74a2801f08f3223d63994f5) Thanks [@Tryferos](https://github.com/Tryferos)! - `identifier-casing` allows `UPPER_CASE` for objects and for constants at the top of a module.

### Patch Changes

- [`4778cf5`](https://github.com/Tryferos/linter/commit/4778cf54e27a2b2e826e0f8a351f0ca4f844c049) Thanks [@Tryferos](https://github.com/Tryferos)! - Fix false positives: `consistent-return` in a `switch` that covers every case (the rule is off, turn on `noImplicitReturns`), type-only re-exports in `no-import-cycle`, overlapping aliases in `module-boundaries`, the root `index` file and config files in `no-barrel-file`, barrels in `file-kind-placement`, and `server-only` and `client-only` in `no-side-effect-imports`.

- [`00b1185`](https://github.com/Tryferos/linter/commit/00b118568908d00c92954362b4f19bee47a284eb) Thanks [@Tryferos](https://github.com/Tryferos)! - `module-boundaries` no longer asks to import a module through its entry when the module has none.

## 0.26.2

### Patch Changes

- [`150a6cc`](https://github.com/Tryferos/linter/commit/150a6cc8eddac4cbab8c1dc9cb79bdf3f0300f37) Thanks [@Tryferos](https://github.com/Tryferos)! - Show the code each rule blocks in the README, with what to write instead.

## 0.26.1

### Patch Changes

- [`f32c17d`](https://github.com/Tryferos/linter/commit/f32c17da0514cfc5ff383883f868273c395be5aa) Thanks [@Tryferos](https://github.com/Tryferos)! - Shorten the README, and move the full configuration reference and rule list to `docs/`.

## 0.26.0

### Minor Changes

- [`bb25db9`](https://github.com/Tryferos/linter/commit/bb25db9f82e9185e2df7edaf3c01acb5f90f172e) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `list-item-children` to the `explicit-behavior` preset: `<ul>` and `<ol>` may only hold `<li>`, and a component that returns `<li>` in one branch must do so in all of them.

- [`bfcbf5f`](https://github.com/Tryferos/linter/commit/bfcbf5f51cc8db0652a2ad9b902c86d2ec0e98bb) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `listener-teardown` to the `explicit-behavior` preset: a function that adds a global listener must return a teardown or pass a `signal`, and `setInterval` can no longer drop its id.

- [`a0e962e`](https://github.com/Tryferos/linter/commit/a0e962e0d49a75a21e2068ab6ce5d3d8e0e6c4fa) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `no-duplicate-sibling-keys` to the `explicit-behavior` preset: two elements written next to each other can no longer share a `key`.

## 0.25.0

### Minor Changes

- [`2b341eb`](https://github.com/Tryferos/linter/commit/2b341eb12158c13290f523372586618fb4f1c186) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `@tstr/linter/bun` for Bun 1.5's built-in linter. Use `export default tstr()` in `oxlint.config.ts` without installing Oxlint. Type-aware rules are on by default, except for the Oxlint-only class instance assignment check. The patched Effect preset remains exclusive to Oxlint.

## 0.24.0

### Minor Changes

- [`87246c3`](https://github.com/Tryferos/linter/commit/87246c352595ae77134279d07046fd2589082085) Thanks [@Tryferos](https://github.com/Tryferos)! - `classes-to-component` no longer names `@/components/ui/Spacer` in the `Spacer` message, since `Spacer` is not a shadcn component. Set it with `presetComponents: [{ name: "Spacer", importPath }]`.

## 0.23.0

### Minor Changes

- [`6257e06`](https://github.com/Tryferos/linter/commit/6257e066459b161320e4ef791a25a689093c25ad) Thanks [@Tryferos](https://github.com/Tryferos)! - `classes-to-component` `presetComponents` entries can be `{ name, importPath }` to name another import path in the message.

## 0.22.0

### Minor Changes

- [`140bbf2`](https://github.com/Tryferos/linter/commit/140bbf29ae1f812fc4d1558d91de80fed86ca3b3) Thanks [@Tryferos](https://github.com/Tryferos)! - `classes-to-component` also replaces `border-t` and `border-b` with `Separator`, `gap-*` and `space-*` with `Row`/`Column`, and `mt-*`, `mb-*`, `pt-*` and `pb-*` with `Spacer` by default. The new `presetComponents` option picks which of these built-in replacements are enforced. `replacements` now adds to them instead of replacing them. The `ScrollArea` import path is now `@/components/ui/ScrollArea`.

## 0.21.0

### Minor Changes

- [`7b9e8e9`](https://github.com/Tryferos/linter/commit/7b9e8e97b87193f68cf0a8213e774a94e5e8b310) Thanks [@Tryferos](https://github.com/Tryferos)! - `main-component-first` reports JSX stored in a variable inside a component.

## 0.20.0

### Minor Changes

- [`237dc95`](https://github.com/Tryferos/linter/commit/237dc95a115963c88035b797eeb3a7cfe794579b) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `named-conditions` to the `named-values` preset: a comparison in an `if` must be named first, like `const isDraft = trip.status === statuses.draft`. `null`, `undefined` and empty-length guards stay allowed.

- [`4a3148a`](https://github.com/Tryferos/linter/commit/4a3148a31fbb0055f4ee904ff031ac4dc2ed8461) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `no-literal-offset` to the `maintaining` preset: in files that import an animation library, an offset like `{ y: 12 }` must come from a named token.

## 0.19.0

### Minor Changes

- [`c41c468`](https://github.com/Tryferos/linter/commit/c41c4688d0fd3278d241f405db133f8258312cce) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `no-hook-imports` to the `structure` preset: `lib` and `data` files can no longer import from a `hooks` folder.

- [`d0b30f9`](https://github.com/Tryferos/linter/commit/d0b30f9cbbc36eca3ad48190f7f6e6a325f7866e) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `no-param-mutation` to the `modular-code` preset: `Object.assign` and similar calls can no longer change a parameter.

- [`970860e`](https://github.com/Tryferos/linter/commit/970860e76e15d74223aba4955cdda34aa0644e77) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `no-silent-catch` to the `explicit-behavior` preset: a discarded `.catch` can no longer drop the error, like `.catch(() => undefined)`.

## 0.18.0

### Minor Changes

- [`584014f`](https://github.com/Tryferos/linter/commit/584014f19506996b1c3bd8bacc5dc04af0f4279c) Thanks [@Tryferos](https://github.com/Tryferos)! - `type-placement` allows a type read from a value declared in the same file, like `typeof Trip.Type`, `(typeof zones)[number]` or `z.infer<typeof Trip>`.

## 0.17.0

### Minor Changes

- [`bc3398c`](https://github.com/Tryferos/linter/commit/bc3398caae425dfc54cf9175d0a13862c2b6fab1) Thanks [@Tryferos](https://github.com/Tryferos)! - oxlint `tstr()` extends Effect's `strict` preset from `@effect/tsgo` when the project depends on `effect`. Turn it off with `effect: false`.

## 0.16.1

### Patch Changes

- [`b133eb2`](https://github.com/Tryferos/linter/commit/b133eb249f5cfb19bb82137844561fab2a956231) Thanks [@Tryferos](https://github.com/Tryferos)! - `prefer-ui-primitives` allows an element passed to a prop, like `render={<button />}`, since it only picks what a primitive renders as.

## 0.16.0

### Minor Changes

- [`6e57548`](https://github.com/Tryferos/linter/commit/6e575489c525747cce7ffa375fcdb395716b9a7b) Thanks [@Tryferos](https://github.com/Tryferos)! - ESLint `tstr()` adds `eslint-config-next/core-web-vitals` before the presets when the project depends on `eslint-config-next`. `next: false` leaves it out. Plugins that both load, like `react-hooks`, share one instance, so ESLint no longer fails with "Cannot redefine plugin".

- [`e5ab4b5`](https://github.com/Tryferos/linter/commit/e5ab4b50945abf35fb9441c2e9f58d5b5b0db318) Thanks [@Tryferos](https://github.com/Tryferos)! - `identifier-casing` takes a casing per kind of name: `globalConstant`, `localConstant`, `variable`, `function`, `object`, `class`, `interface`, `typeAlias`, `enum` and `typeParameter`, each a list of `camelCase`, `PascalCase`, `UPPER_CASE` or `snake_case`. Defaults are unchanged. The `naming` preset passes them on, like `naming({ "identifier-casing": { globalConstant: ["UPPER_CASE"] } })`.

- [`a35b650`](https://github.com/Tryferos/linter/commit/a35b6500ebe93f2ec328d47a9fd89014adbec156) Thanks [@Tryferos](https://github.com/Tryferos)! - `modular-code` allows 4 parameters per function by default, up from 3.

- [`d315497`](https://github.com/Tryferos/linter/commit/d3154977ec28f032d9dd317785b56adc6e3800d8) Thanks [@Tryferos](https://github.com/Tryferos)! - ESLint `tstr()` reports no warnings from `eslint-config-next`: its warnings become errors, with their options kept. Rules that report code the React Compiler skips, or that TypeScript and React 19 make moot, are off.

- [`8fab925`](https://github.com/Tryferos/linter/commit/8fab9258f6c5bb4e6c4bfec433cc8193bebefb46) Thanks [@Tryferos](https://github.com/Tryferos)! - ESLint `tstr()` turns off `eslint-config-next`'s `jsx-a11y` and style rules, like `@next/next/no-img-element`, in vendored files. Its bug rules, like `react/jsx-key` and `react-hooks/rules-of-hooks`, stay on.

- [`a4f83ae`](https://github.com/Tryferos/linter/commit/a4f83ae55b1b2c63d9e36d9e249ca07aa1ebc7e7) Thanks [@Tryferos](https://github.com/Tryferos)! - Breaking: `tstr/no-default-export` is now `tstr/no-anonymous-default-export`. Like `import/no-anonymous-default-export`, it allows named default exports and reports anonymous ones, with the same `allow*` options. ESLint `tstr()` turns Next's copy off while `structure` is on. The `framework` layout option now only affects `only-export-components`.

- [`46c49ec`](https://github.com/Tryferos/linter/commit/46c49ec8053ab96dcace84e75bbd20955dfe8244) Thanks [@Tryferos](https://github.com/Tryferos)! - New `prefer-ui-primitives` rule in `design-system`. It reports HTML elements that a UI primitive replaces, like `<button>` when `components/ui` has `button.tsx` or `Button.tsx`. The primitive folders come from `layout.vendored`, and `primitives` maps elements to components.

- [`a34df3d`](https://github.com/Tryferos/linter/commit/a34df3d023d211d94112a5287103be4c7b94381d) Thanks [@Tryferos](https://github.com/Tryferos)! - oxlint `tstr()` runs the `suspicious` category as errors instead of warnings. Pass `categories: { suspicious: "off" }` to skip it.

- [`c0c2ff4`](https://github.com/Tryferos/linter/commit/c0c2ff49c26855ac866a45c45e58695e2e2379a2) Thanks [@Tryferos](https://github.com/Tryferos)! - `tstr()` reports unused disable directives as errors in oxlint and ESLint.

- [`7ff8d34`](https://github.com/Tryferos/linter/commit/7ff8d342dfb3dfd97f57d802f00378c1cf98ebfb) Thanks [@Tryferos](https://github.com/Tryferos)! - `no-utility-types` bans only `Omit`, `Exclude` and `Extract` by default. `Partial`, `Required`, `Pick`, `Readonly` and `Record` are allowed unless listed in `banned`.

## 0.15.1

### Patch Changes

- [`12df363`](https://github.com/Tryferos/linter/commit/12df363c9cf814728d1dc2341c0f7c1c2a296d0c) Thanks [@Tryferos](https://github.com/Tryferos)! - `single-use-file-grouping` stays silent when the whole kind folder is one chain of files used only by each other, like `AgentChat` → `ChatThread` → `ChatMessage`.

## 0.15.0

### Minor Changes

- [`9850480`](https://github.com/Tryferos/linter/commit/9850480e08351f0439d653758415f0665496679f) Thanks [@Tryferos](https://github.com/Tryferos)! - `concern-folder-size` reports a concern folder that is the only entry in its kind folder, like `components/trip-list/` with nothing beside it.

### Patch Changes

- [`6571b6d`](https://github.com/Tryferos/linter/commit/6571b6d70f13130b2edf8abcebf8d3dca5f3d55a) Thanks [@Tryferos](https://github.com/Tryferos)! - `single-use-file-grouping` no longer asks to group files when every other file in the kind folder would move too, which left `components/` holding a single folder.

## 0.14.0

### Minor Changes

- [`b489ec7`](https://github.com/Tryferos/linter/commit/b489ec7bd9cc871674b334c0968f5195c42515bf) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `cognitive-complexity` and use it in the `modular-code` preset instead of `sonarjs/cognitive-complexity`. It counts the same way, except that the cases of a `switch` add no nesting, so an `if` inside a case costs 1.

- [`99dceed`](https://github.com/Tryferos/linter/commit/99dceed527caa4ceee114b5b34e13f475e6a4728) Thanks [@Tryferos](https://github.com/Tryferos)! - Drop `eslint-plugin-sonarjs`: `modular-code` now needs no extra package and is always on in ESLint too.

## 0.13.0

### Minor Changes

- [`00e03f3`](https://github.com/Tryferos/linter/commit/00e03f3a27593535694a6772c330bfd740af028b) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `type-placement` to the `structure` preset: types live in files of a `types/` folder, and `.tsx` files declare only the props type of each of their components.

## 0.12.0

### Minor Changes

- [`32e7ff6`](https://github.com/Tryferos/linter/commit/32e7ff6b0141d3023324987975583554716e621f) Thanks [@Tryferos](https://github.com/Tryferos)! - `main-component-first` and `props-above-component` name the component of a lowercase file after its whole name in PascalCase, so `workouts.tab.tsx` holds `WorkoutsTab` and `user-card.tsx` holds `UserCard`.

- [`1b9e113`](https://github.com/Tryferos/linter/commit/1b9e113a60dd776da253735350bcdb0ba410f6a7) Thanks [@Tryferos](https://github.com/Tryferos)! - `module-boundaries` layer `entries` take globs, so `entries: ["index", "actions/**"]` lets other modules import every file in `actions/`.

- [`4afc611`](https://github.com/Tryferos/linter/commit/4afc611e16150c0395f219c6a198f4edbe748677) Thanks [@Tryferos](https://github.com/Tryferos)! - `only-export-components` is off in the entries of isolated modules and their submodules, which export a module's hooks and functions next to its components.

### Patch Changes

- [`68fa1c8`](https://github.com/Tryferos/linter/commit/68fa1c8809c14d64d0dc86c08c72917765fdc8d6) Thanks [@Tryferos](https://github.com/Tryferos)! - Export the `PreferredApi` type from `@tstr/linter/oxlint/maintaining` and `@tstr/linter/eslint/maintaining`, to type `preferred-apis` entries kept in their own file.

## 0.11.0

### Minor Changes

- [`0dd8366`](https://github.com/Tryferos/linter/commit/0dd8366d664a41198f6bc0bb3ee6c0f275db58e2) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `kind-file-names` to the `structure` preset: set `kindFiles` in the layout to give each kind folder its file name patterns, like `{kebab-case}.model.ts` for `models/`.

- [`e4e81fe`](https://github.com/Tryferos/linter/commit/e4e81fec01585021fec5fe4bae4a5500c1fe2eee) Thanks [@Tryferos](https://github.com/Tryferos)! - `module-boundaries` layers take `requireEntry`, which reports the files of a module or submodule folder that has no entry file.

### Patch Changes

- [`d1a63e3`](https://github.com/Tryferos/linter/commit/d1a63e3123ac5c171016ec4fc363d5516fae417f) Thanks [@Tryferos](https://github.com/Tryferos)! - `tstr()` allows array index keys in vendored files, such as shadcn components, while `eqeqeq`, button types and `no-side-effect-imports` stay on there.

## 0.10.0

### Minor Changes

- [`b4510b6`](https://github.com/Tryferos/linter/commit/b4510b6e97cbc8504e38abfadd892758f75f2dd1) Thanks [@Tryferos](https://github.com/Tryferos)! - The `strict-types` preset requires `import type` for imports used only as types (`consistent-type-imports`).

- [`c38848c`](https://github.com/Tryferos/linter/commit/c38848ce99d878b45f189ca70a1020a1e66f2d78) Thanks [@Tryferos](https://github.com/Tryferos)! - `module-boundaries` layers take `submodules`: modules nested inside a module, found by folder or name pattern, with an import policy for ancestors, descendants and siblings. By default children use their parents' internals, and parents and siblings import a child only through its entry.

- [`47e579c`](https://github.com/Tryferos/linter/commit/47e579c7587fd2222e4bff2da0f5db6a5478871d) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-accumulating-spread` rule to the `modern-syntax` preset. It reports a `reduce` accumulator, or a variable a loop reassigns, that is spread into a new copy on every iteration.

- [`1ed6a5e`](https://github.com/Tryferos/linter/commit/1ed6a5e79bda8b7302a2945b12f92ce13859c656) Thanks [@Tryferos](https://github.com/Tryferos)! - The `explicit-behavior` preset disallows an array index as a React `key` (`no-array-index-key`).

- [`8c3a2da`](https://github.com/Tryferos/linter/commit/8c3a2daa490998c0cc80107a57b601f67f7a5006) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-barrel-file` rule to the `structure` preset. It reports files that only re-export other modules. The entries of isolated `module-boundaries` modules, such as `features/home/index.ts`, may still re-export.

- [`f92c40d`](https://github.com/Tryferos/linter/commit/f92c40d1f803be353f291560f6c30075a724e3f9) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-console` rule to the `maintaining` preset. It reports `console` outside the logger module, `logger.ts` by default. Name your own with `allowedFiles`.

- [`63d4bc3`](https://github.com/Tryferos/linter/commit/63d4bc3e2b980a23d1f5b957453d183b84b9e939) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-default-export` rule to the `structure` preset. It reports default exports, except in config, Storybook, declaration and Convex files. With the new `framework: "next"` layout key, which `tstr()` sets when the project depends on `next`, Next.js route files and `pages/` may default-export too.

- [`9076768`](https://github.com/Tryferos/linter/commit/90767681253ee01c53c22dd66f39ea06ee725c0a) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-else-after-guard` rule to the `modular-code` preset, in place of `no-else-return`. It reports an `else` after an `if` block that ends in `return`, `throw`, `continue` or `break`.

- [`2780ff3`](https://github.com/Tryferos/linter/commit/2780ff3ee9f3c4238b9fafe4d7d888a353fce5c6) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-import-cycle` rule to the `structure` preset. It reports an import that leads back to the importing file and lists the files of the cycle. Type-only and dynamic imports don't count.

- [`57db5b8`](https://github.com/Tryferos/linter/commit/57db5b833cca34f5bbf130fd3eaf6d08a593f822) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-restricted-effect-calls` rule to the `react-effects` preset. It reports calls in effects that have a better place, data fetching with `fetch`, `axios`, `ky` and `apiClient` by default. List your own calls and where they belong with `restricted`.

- [`f6f2fdf`](https://github.com/Tryferos/linter/commit/f6f2fdf49ac8b8e772a6de6157caea87fa5aec9b) Thanks [@Tryferos](https://github.com/Tryferos)! - The `components` preset turns on `only-export-components`, so a file that exports components exports nothing else but constants and Fast Refresh keeps working. With `framework: "next"`, Next's route exports such as `metadata` are allowed. It is off in vendored, story and test files. ESLint needs `eslint-plugin-react-refresh`; `tstr()` adds the rule when the project depends on it, and `components({ reactRefresh: false })` leaves it out.

- [`bcb5fef`](https://github.com/Tryferos/linter/commit/bcb5fef960aea9ec4388ebb554274c849a905a85) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `preferred-apis` to the `maintaining` preset: list the imports, calls, classes, JSX children and literals the project replaces, with what to use instead and the files that may still use them.

- [`3ee8a63`](https://github.com/Tryferos/linter/commit/3ee8a635742938231e8257d5b8dbb92c11feabf7) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `react-effects` preset. It turns on every rule of `eslint-plugin-react-you-might-not-need-an-effect`, plus `set-state-in-effect` and `exhaustive-deps`, so effects that React's "You Might Not Need an Effect" replaces are reported. `tstr()` turns it on when the project depends on `react` and the plugin, and in ESLint also on `eslint-plugin-react-hooks`.

- [`5bb9d75`](https://github.com/Tryferos/linter/commit/5bb9d755b327bcbff990982db530481ba4e4850f) Thanks [@Tryferos](https://github.com/Tryferos)! - The `strict-types` preset requires a compare function when sorting anything but strings (`require-array-sort-compare`).

- [`7b64166`](https://github.com/Tryferos/linter/commit/7b64166ff5e8fccf19c3c0c18dbada55a0e29f49) Thanks [@Tryferos](https://github.com/Tryferos)! - The `strict-types` preset requires booleans in conditions, strings and numbers included (`strict-boolean-expressions`), so `count && <Badge />` can't render `0`.

- [`f9f6b64`](https://github.com/Tryferos/linter/commit/f9f6b6498728d99892d2fc7516d3bc7153b7609b) Thanks [@Tryferos](https://github.com/Tryferos)! - The `strict-types` preset requires a `switch` over a union to handle every member (`switch-exhaustiveness-check`).

### Patch Changes

- [`9a86dc1`](https://github.com/Tryferos/linter/commit/9a86dc1e1b1e0f2570f4353022e47b0fc9b96aae) Thanks [@Tryferos](https://github.com/Tryferos)! - Project detection ignores tsconfig `paths` whose target has no `*`, since they point to one file rather than a folder.

## 0.9.0

### Minor Changes

- [`863e695`](https://github.com/Tryferos/linter/commit/863e6950f9bcd83dce5fd47df50f0e5b5af5fa96) Thanks [@Tryferos](https://github.com/Tryferos)! - `design-system` takes `shadcn: false` to keep only its own rules, without `@shadcn/lint`. `tstr()` turns it on for projects with Tailwind and adds the shadcn rules only when `@shadcn/lint` is installed.

### Patch Changes

- [`cba36c6`](https://github.com/Tryferos/linter/commit/cba36c63e33a8b3eb17a4f999000e0301d948fdc) Thanks [@Tryferos](https://github.com/Tryferos)! - `classes-to-component` also catches classes with Tailwind v4's trailing important modifier, like `overflow-auto!`.

## 0.8.0

### Minor Changes

- [`fe2e969`](https://github.com/Tryferos/linter/commit/fe2e969912d67bb84b8c45c0b99505a823da8e2f) Thanks [@Tryferos](https://github.com/Tryferos)! - oxlint `components` turns off `react/react-in-jsx-scope`, since the automatic JSX runtime imports React by itself.

- [`693145a`](https://github.com/Tryferos/linter/commit/693145a8b9df008279f0bc6f803a3b086f0ff7ba) Thanks [@Tryferos](https://github.com/Tryferos)! - oxlint `explicit-behavior` turns off `import/no-unassigned-import`, which `no-side-effect-imports` replaces with a stylesheet exception.

- [`4b1f8e5`](https://github.com/Tryferos/linter/commit/4b1f8e53a2f9927c871794ef1aefc88c7690b12d) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `tstr()` in `@tstr/linter/oxlint` and `@tstr/linter/eslint`: one config with every preset that fits the project. It reads `package.json`, `tsconfig.json` paths and `components.json` to pick presets, plugins, ignores and the layout, and turns off style rules in vendored files.

- [`b19254c`](https://github.com/Tryferos/linter/commit/b19254c0ad9e380a51db3db9fe6227b0bb24d294) Thanks [@Tryferos](https://github.com/Tryferos)! - `vendored()` leaves `no-unused-vars`, `shadcn/no-unknown-classes` and `module-boundaries` on in vendored files, so `design-system` can be passed to it.

### Patch Changes

- [`1ece7ed`](https://github.com/Tryferos/linter/commit/1ece7ede8b369547b66e693021c484388b5c1eba) Thanks [@Tryferos](https://github.com/Tryferos)! - `icon-size-classes` also checks namespaced icons, like `<Lucide.CheckIcon size={20} />`.

## 0.7.0

### Minor Changes

- [`cf334ee`](https://github.com/Tryferos/linter/commit/cf334eed82f5c1279ca939479da1891d0e77bebe) Thanks [@Tryferos](https://github.com/Tryferos)! - **Breaking:** `scroll-area-only` is now `classes-to-component`. It takes a list of `replacements`, each with class globs and the component to use instead, and defaults to the scroll area. Replace `"scroll-area-only": { component, importPath }` with `"classes-to-component": { replacements: [{ classes: ["overflow-{x-,y-,}{auto,scroll}"], component, importPath }] }`.

- [`46c0658`](https://github.com/Tryferos/linter/commit/46c0658721fbdb7bc5eb242d7c1e6c6913f5cefd) Thanks [@Tryferos](https://github.com/Tryferos)! - The `components` preset now requires object types to be declared with `type`, the only form `props-above-component` reads. With ESLint it needs `typescript-eslint`.

- [`9118b92`](https://github.com/Tryferos/linter/commit/9118b9299a9530fe1cddab2547555442bde33510) Thanks [@Tryferos](https://github.com/Tryferos)! - Add a shared `layout` for the `structure`, `components` and `design-system` presets. Define `sourceRoot`, `aliases`, `componentFolders`, `kinds`, `kindFolders`, `vendored` and `layers` once with `defineLayout` from `@tstr/linter/layout`, and every rule that reads folders uses them. Options passed for a single rule still win. `ignoredFolders` entries may now also name a file.

- [`2a3897b`](https://github.com/Tryferos/linter/commit/2a3897b314c1be14cbe9a31cd2c14d018a6d4a90) Thanks [@Tryferos](https://github.com/Tryferos)! - `main-component-first` now reports a second exported component in a component file. Exported functions named after the file's component, such as `CardSkeleton` in `Card.tsx`, stay allowed.

- [`326163d`](https://github.com/Tryferos/linter/commit/326163d71c779c1bf0f46627b42be8c716a8d9f7) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `module-boundaries` rule to the `structure` preset. Each layer imports only itself and the layers below it (by default shared → ui → components → features → app), feature modules can't import each other, and the rest of the code imports a feature only through its `index`. Layers, entries, the names an entry may export, and whether every file must be in a layer are configurable.

- [`f756f30`](https://github.com/Tryferos/linter/commit/f756f3005ac27c09a7d183f112186e399a36ea5c) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-literal-comparison` rule to the `named-values` preset. It reports string literals compared with `===`, `!==`, `==` or `!=`, except `typeof` checks and the strings in `ignore` (default `""`). `namedValues()` now loads the tstr plugin.

- [`0c43005`](https://github.com/Tryferos/linter/commit/0c43005adb70dae83f448d22aa33366d0235b890) Thanks [@Tryferos](https://github.com/Tryferos)! - `no-process-env` now reports default values for environment variables in the environment module: `process.env.X ?? value`, `process.env.X || value` and `const { X = value } = process.env`.

- [`277fa0d`](https://github.com/Tryferos/linter/commit/277fa0d3739bdc0bbcb33772577cd71469f7f510) Thanks [@Tryferos](https://github.com/Tryferos)! - Add the `no-side-effect-imports` rule to the `explicit-behavior` preset. It reports imports that bind no name, except paths matching `allow` (default `**/*.css`). `explicitBehavior()` now takes options and loads the tstr plugin.

- [`8f3bf80`](https://github.com/Tryferos/linter/commit/8f3bf80719a68fe8c6e039484fc23433ed704bbc) Thanks [@Tryferos](https://github.com/Tryferos)! - Add `vendored(layout, presets)` for oxlint and ESLint. It turns off every rule of the given presets in the layout's `vendored` files, such as generated shadcn components, while other presets keep checking them.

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
