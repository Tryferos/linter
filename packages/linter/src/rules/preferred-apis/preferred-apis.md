# `tstr/preferred-apis`

Disallow APIs the project replaces with its own, such as a wrapper, a prop or a named value.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Projects wrap libraries, give components props for what children used to do, and name values that were literals. Nothing stops the next change from reaching past them, and each direct use is one more place to change later. This rule takes those conventions as config, so two projects with different wrappers share the same rule.

Without options it reports nothing.

## ❌ Incorrect

```tsx
import * as Dialog from "@radix-ui/react-dialog";
import { format } from "date-fns";

<Button><PlusIcon /> Add</Button>;
<Text size="lg" />;
router.push("/settings");
```

## ✅ Correct

```tsx
import { Dialog } from "@/components/ui/dialog";
import { formatDate } from "@/lib/dates";

<Button icon={<PlusIcon />}>Add</Button>;
<Text size={sizes.lg} />;
router.push(routes.settings);
```

## Options

```ts
{ preferred?: PreferredApi[] } // default: []
```

Every entry has a `kind`, a `use` message that ends the report, and optional `allowedFiles`: globs, relative to where the linter runs, of files that may use the API, like its wrapper. `*` doesn't cross `/`; `**` does; `{a,b}` picks one.

| `kind` | Fields | Reports |
| ------ | ------ | ------- |
| `import` | `from` (glob), `names?` | Imports from matching modules, or only the listed names. `default` and `*` name the default and namespace imports. |
| `call` | `calls` (globs) | Calls whose path, like `fetch` or `axios.*`, matches. |
| `construct` | `classes` (globs) | `new` of matching classes. |
| `child` | `parent`, `child` (globs) | A JSX element directly inside another one. |
| `prop-literal` | `component` (glob), `prop` | A string or number literal passed to the prop. |
| `argument-literal` | `calls` (globs), `argument?` (default `0`) | A string or number literal passed as that argument. |

```ts
"tstr/preferred-apis": ["error", {
  preferred: [
    { kind: "import", from: "@radix-ui/react-*", use: "Use the components in `@/components/ui`.", allowedFiles: ["src/components/ui/**"] },
    { kind: "import", from: "date-fns{,/fp}", names: ["format"], use: "Use `formatDate` from `@/lib/dates`." },
    { kind: "child", parent: "Button", child: "*Icon", use: "Pass the icon to the `icon` prop." },
    { kind: "prop-literal", component: "Text", prop: "size", use: "Use a value from `sizes`." },
    { kind: "argument-literal", calls: ["router.push"], use: "Use a path from `routes`." },
  ],
}]
```

With the presets:

```ts
maintaining({ "preferred-apis": { preferred: [/* … */] } })
```
