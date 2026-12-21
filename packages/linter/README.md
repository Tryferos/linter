# @tstr/linter

A strict, ready-made lint setup for TypeScript and React projects. It catches bugs, accessibility gaps and messy structure that the usual rules miss, and works with **Bun**, **oxlint** and **ESLint**.

## What it catches

```tsx
<ul>
  {trips.map((trip) => (
    <div key={trip.id}>
      {trip.status === "draft" && <span>Draft</span>}
      <Button onClick={onDelete}>
        <Trash2Icon />
      </Button>
    </div>
  ))}
</ul>
```

- `list-item-children`: `<div>` sits directly in `<ul>`, where only `<li>` is allowed.
- `no-literal-comparison`: compare against a named value instead of `"draft"`.
- `icon-button-tooltip`: `<Button>` shows an icon without text, so readers have to guess what it does (in projects with Tailwind).

## Get started

Install it for your linter, add one config file, and run the linter.

**oxlint**: `bun add -d @tstr/linter oxlint`

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { tstr } from "@tstr/linter/oxlint";

export default defineConfig(tstr());
```

**ESLint**: `bun add -d @tstr/linter eslint typescript-eslint`

```js
// eslint.config.mjs
import { tstr } from "@tstr/linter/eslint";

export default await tstr();
```

**Bun 1.5 or later**: `bun add -d @tstr/linter`, then run `bun lint --no-script`

```ts
// oxlint.config.ts
import { tstr } from "@tstr/linter/bun";

export default tstr();
```

`tstr()` reads your `package.json` and turns on the rules that fit, such as React rules when you use React.

## What's inside

Rules come in presets, one per concern:

| Preset | Keeps your code |
| ------ | --------------- |
| `strictTypes`, `types` | Type-safe: no `any` leaks, casts or enums |
| `explicitBehavior` | Free of hidden bugs: swallowed errors, leaked listeners, broken lists |
| `reactEffects`, `reactCompiler` | Free of needless effects and manual memoization |
| `components`, `models`, `naming` | Consistent in how components, models and names are written |
| `structure` | Organised: files in the right folder, no import cycles, features kept apart |
| `designSystem` | On your design system: UI components over raw HTML, tooltips on icon buttons |
| `modularCode`, `modernSyntax` | Small and simple: limits on complexity, nesting and length |
| `namedValues`, `maintaining` | Easy to change: no magic numbers, stray `fetch` or `process.env` |
| `meta` | Tidy in its lint config: rules live in named files |

Some presets need an extra package, mostly in ESLint, and stay off until you add it. See [what each preset needs](https://github.com/Tryferos/linter/blob/main/packages/linter/docs/configuration.md#one-config).

## Change the defaults

Turn a preset off with `false`, or pass options to its rules:

```ts
tstr({
  reactCompiler: false,
  maintaining: { "no-process-env": { allowedFiles: ["src/config/env.ts"] } },
});
```

## Learn more

- [All rules](https://github.com/Tryferos/linter/blob/main/packages/linter/docs/rules.md), each with examples
- [Configuration](https://github.com/Tryferos/linter/blob/main/packages/linter/docs/configuration.md): presets, options, folder layout, generated code and overrides

Needs Node 22 or later, and oxlint 1.96 or later or ESLint 9 or 10. ESM only.
