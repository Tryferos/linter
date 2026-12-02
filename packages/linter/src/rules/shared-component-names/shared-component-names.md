# `tstr/shared-component-names`

Require the `.shared.tsx` suffix on components that two or more files use, and only on those.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Changing a component used in one place is safe; changing one used in ten is not. The suffix shows the difference in the file tree and in every import.

## ❌ Incorrect

```text
components/
  Card.tsx           used by two files
  Badge.shared.tsx   used by one file
```

## ✅ Correct

```text
components/
  Card.shared.tsx    used by two files
  Badge.tsx          used by one file
```

## Options

```ts
{
  sourceRoot?: string;                    // default: "src"
  aliases?: { [prefix: string]: string }; // default: "@/" points to sourceRoot
  componentFolders?: string[];            // default: ["components"]
  ignoredFolders?: string[];              // default: ["components/ui", "components/shared"]
}
```

Only `.tsx` files inside a component folder are checked. `sourceRoot` is relative to the directory the linter runs in. Files outside it, and `.test`, `.spec` and `.stories` files, are never checked.

`aliases` maps import prefixes to folders, like `paths` in `tsconfig.json`. `.test`, `.spec` and `.stories` files don't count as users. Imports are found by reading the files in `sourceRoot`, so a component that is only used outside it counts as unused. In editors, a changed import can take up to five seconds to show.

```ts
"tstr/shared-component-names": ["error", { ignoredFolders: ["components/ui", "components/common"] }]
```
