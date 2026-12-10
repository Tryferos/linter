# `tstr/no-anonymous-default-export`

Disallow anonymous values as default exports. Works like `import/no-anonymous-default-export`, which `eslint-config-next` turns on, with the same options and defaults.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

An anonymous default export has no name of its own, so each importer picks one, and stack traces, React DevTools and editor search show nothing useful. A name at the export keeps it the same everywhere.

## ❌ Incorrect

```ts
export default () => <main />;
export default function () {}
export default class {}
export default { theme: "dark" };
```

## ✅ Correct

```ts
export default function Page() {}

const config = { theme: "dark" };
export default config;

export default defineConfig({});
```

## Options

Each option allows one kind of anonymous default export.

| Option | Allows | Default |
| ------ | ------ | ------- |
| `allowArray` | `export default []` | `false` |
| `allowArrowFunction` | `export default () => {}` | `false` |
| `allowAnonymousClass` | `export default class {}` | `false` |
| `allowAnonymousFunction` | `export default function () {}` | `false` |
| `allowCallExpression` | `export default defineConfig({})` | `true` |
| `allowLiteral` | `export default 1`, `` export default `a` `` | `false` |
| `allowNew` | `export default new Store()` | `false` |
| `allowObject` | `export default {}` | `false` |

```ts
"tstr/no-anonymous-default-export": ["error", { allowObject: true }]
```
