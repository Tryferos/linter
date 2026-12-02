# `tstr/concern-folder-size`

Require a concern folder inside a kind folder, such as `components/header/`, to hold at least two files.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A subfolder groups files that belong together. With one file in it, there is nothing to group: it only adds a level to every path.

## ❌ Incorrect

```text
components/
  load/
    Spinner.tsx
```

## ✅ Correct

```text
components/
  Spinner.tsx
  menu/
    Menu.tsx
    MenuItem.tsx
```

## Options

```ts
{
  sourceRoot?: string;    // default: "src"
  kindFolders?: string[]; // default: actions, components, data, errors, hooks, lib, middleware, models,
                          // parsers, providers, queries, schemas, shared, stores, tables, types, ui, utils
}
```

`sourceRoot` is relative to the directory the linter runs in. Files outside it, and `.test`, `.spec` and `.stories` files, are never checked. Test files don't count towards the two files.

```ts
"tstr/concern-folder-size": ["error", { kindFolders: ["components", "hooks", "lib"] }]
```
