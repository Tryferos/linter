# `tstr/no-side-effect-imports`

Require every import to bind a name. Stylesheets may still be imported for their side effect.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`import "./setup"` runs code that the import line doesn't name, so the reader can't see what changes or search for where it happens. Exporting a function and calling it makes the effect visible where it runs.

## ❌ Incorrect

```ts
import "./analytics";
```

## ✅ Correct

```ts
import { startAnalytics } from "./analytics";
import "./globals.css";

startAnalytics();
```

## Options

```ts
{
  allow?: string[]; // default: ["**/*.css", "server-only", "client-only"]
}
```

`allow` holds globs of import paths, as written in the import, that may be imported without a name. `*` matches inside one path segment, `**` across segments, and `{a,b}` either one. Setting the option replaces the default.

```ts
"tstr/no-side-effect-imports": ["error", { allow: ["**/*.css", "@testing-library/jest-dom/*"] }]
```
