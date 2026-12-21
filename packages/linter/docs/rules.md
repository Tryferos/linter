# Rules

Every rule runs in Bun, oxlint and ESLint. See [Presets](configuration.md#presets) for the preset that turns each one on.

| Rule | Description | oxlint | ESLint |
| ---- | ----------- | :----: | :----: |
| [`cognitive-complexity`](../src/rules/cognitive-complexity/cognitive-complexity.md) | Limit the cognitive complexity of each function; a `switch` counts as 1 and its cases add no nesting | ✅ | ✅ |
| [`classes-to-component`](../src/rules/classes-to-component/classes-to-component.md) | Disallow classes a design system component replaces, like `overflow-auto` for the scroll area | ✅ | ✅ |
| [`concern-folder-size`](../src/rules/concern-folder-size/concern-folder-size.md) | Require at least two files and a sibling for a concern folder | ✅ | ✅ |
| [`file-kind-placement`](../src/rules/file-kind-placement/file-kind-placement.md) | Keep components, hooks, functions and values in the folder of their kind | ✅ | ✅ |
| [`icon-button-tooltip`](../src/rules/icon-button-tooltip/icon-button-tooltip.md) | Require a tooltip on buttons that show an icon without text | ✅ | ✅ |
| [`icon-size-classes`](../src/rules/icon-size-classes/icon-size-classes.md) | Disallow the `size` prop on icons; use a `size-*` class | ✅ | ✅ |
| [`identifier-casing`](../src/rules/identifier-casing/identifier-casing.md) | Require a chosen casing for each kind of name | ✅ | ✅ |
| [`kind-file-names`](../src/rules/kind-file-names/kind-file-names.md) | Require the files in each kind folder to follow its name pattern | ✅ | ✅ |
| [`list-item-children`](../src/rules/list-item-children/list-item-children.md) | Require the children of `<ul>` and `<ol>` to be `<li>`, in every branch of an item component | ✅ | ✅ |
| [`listener-teardown`](../src/rules/listener-teardown/listener-teardown.md) | Require functions that add a global listener or start an interval to offer a way to stop it | ✅ | ✅ |
| [`main-component-first`](../src/rules/main-component-first/main-component-first.md) | Start component files with the component they are named after, export no other component, keep helpers small, keep JSX out of variables | ✅ | ✅ |
| [`model-namespace-import`](../src/rules/model-namespace-import/model-namespace-import.md) | Import and use models as a namespace named after the file | ✅ | ✅ |
| [`module-boundaries`](../src/rules/module-boundaries/module-boundaries.md) | Let each layer import only itself and lower layers, and features only through their entry | ✅ | ✅ |
| [`named-conditions`](../src/rules/named-conditions/named-conditions.md) | Require comparisons in an `if` to be named first, except `null`, `undefined` and empty-length guards | ✅ | ✅ |
| [`no-accumulating-spread`](../src/rules/no-accumulating-spread/no-accumulating-spread.md) | Disallow spreading an accumulator into a copy on every iteration | ✅ | ✅ |
| [`no-anonymous-default-export`](../src/rules/no-anonymous-default-export/no-anonymous-default-export.md) | Disallow anonymous values as default exports | ✅ | ✅ |
| [`no-barrel-file`](../src/rules/no-barrel-file/no-barrel-file.md) | Disallow files that only re-export other modules, except feature entries | ✅ | ✅ |
| [`no-console`](../src/rules/no-console/no-console.md) | Disallow `console` outside the logger module | ✅ | ✅ |
| [`no-duplicate-sibling-keys`](../src/rules/no-duplicate-sibling-keys/no-duplicate-sibling-keys.md) | Disallow the same `key` on two elements written next to each other | ✅ | ✅ |
| [`no-else-after-guard`](../src/rules/no-else-after-guard/no-else-after-guard.md) | Disallow `else` after a block that ends in `return`, `throw`, `continue` or `break` | ✅ | ✅ |
| [`no-enum`](../src/rules/no-enum/no-enum.md) | Disallow TypeScript enums; use `as const` objects or unions | ✅ | ✅ |
| [`no-hook-imports`](../src/rules/no-hook-imports/no-hook-imports.md) | Disallow importing hooks into `lib` and `data` files, so plain code stays free of React and stores | ✅ | ✅ |
| [`no-import-cycle`](../src/rules/no-import-cycle/no-import-cycle.md) | Disallow imports that lead back to the importing file | ✅ | ✅ |
| [`no-inline-type-operators`](../src/rules/no-inline-type-operators/no-inline-type-operators.md) | Disallow conditional and mapped types in component files | ✅ | ✅ |
| [`no-literal-comparison`](../src/rules/no-literal-comparison/no-literal-comparison.md) | Disallow comparing against string literals; compare against a named value | ✅ | ✅ |
| [`no-literal-duration`](../src/rules/no-literal-duration/no-literal-duration.md) | Disallow numeric duration literals; use shared named durations | ✅ | ✅ |
| [`no-literal-http-status`](../src/rules/no-literal-http-status/no-literal-http-status.md) | Disallow numeric HTTP status literals; use shared named constants | ✅ | ✅ |
| [`no-literal-offset`](../src/rules/no-literal-offset/no-literal-offset.md) | Disallow numeric animation offsets like `{ y: 12 }` in files that import an animation library | ✅ | ✅ |
| [`no-model-classes`](../src/rules/no-model-classes/no-model-classes.md) | Disallow classes in model files; write plain functions | ✅ | ✅ |
| [`no-param-mutation`](../src/rules/no-param-mutation/no-param-mutation.md) | Disallow `Object.assign` and similar calls that change a parameter, which `no-param-reassign` misses | ✅ | ✅ |
| [`no-process-env`](../src/rules/no-process-env/no-process-env.md) | Disallow `process.env` / `import.meta.env` outside the environment module, and defaults inside it | ✅ | ✅ |
| [`no-raw-fetch`](../src/rules/no-raw-fetch/no-raw-fetch.md) | Disallow global `fetch` outside the API client module | ✅ | ✅ |
| [`no-restricted-effect-calls`](../src/rules/no-restricted-effect-calls/no-restricted-effect-calls.md) | Disallow calls in effects that have a better place, such as data fetching | ✅ | ✅ |
| [`no-side-effect-imports`](../src/rules/no-side-effect-imports/no-side-effect-imports.md) | Require every import to bind a name, except stylesheets | ✅ | ✅ |
| [`no-silent-catch`](../src/rules/no-silent-catch/no-silent-catch.md) | Disallow `.catch` handlers that drop the error, like `.catch(() => undefined)` | ✅ | ✅ |
| [`no-type-casts`](../src/rules/no-type-casts/no-type-casts.md) | Disallow `as` / `<T>` type assertions | ✅ | ✅ |
| [`no-utility-types`](../src/rules/no-utility-types/no-utility-types.md) | Disallow TypeScript utility types; declare explicit types | ✅ | ✅ |
| [`prefer-ui-primitives`](../src/rules/prefer-ui-primitives/prefer-ui-primitives.md) | Disallow HTML elements that a UI primitive replaces, like `<button>` when `components/ui` has a `Button` | ✅ | ✅ |
| [`preferred-apis`](../src/rules/preferred-apis/preferred-apis.md) | Disallow APIs the project replaces with its own, such as a wrapper, a prop or a named value | ✅ | ✅ |
| [`props-above-component`](../src/rules/props-above-component/props-above-component.md) | Destructure component props, with their named type directly above | ✅ | ✅ |
| [`root-config-without-rules`](../src/rules/root-config-without-rules/root-config-without-rules.md) | Disallow inline rules in the root lint config; extend intent-named files | ✅ | ✅ |
| [`shared-component-names`](../src/rules/shared-component-names/shared-component-names.md) | Require `.shared.tsx` on components used by two or more files | ✅ | ✅ |
| [`single-use-file-grouping`](../src/rules/single-use-file-grouping/single-use-file-grouping.md) | Group a file used only by one sibling into a folder with it | ✅ | ✅ |
| [`type-placement`](../src/rules/type-placement/type-placement.md) | Require types to live in `types/` folders, except one props type per component | ✅ | ✅ |
