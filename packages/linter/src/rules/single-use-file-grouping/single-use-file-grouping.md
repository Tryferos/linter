# `tstr/single-use-file-grouping`

Require a file that only one sibling uses to move into a concern folder with it.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

In a flat `components/` folder, nothing shows that `Logo.tsx` is a part of `Header.tsx`. A folder for the two says so, and leaves the kind folder with one entry per concern.

## ❌ Incorrect

```text
components/
  Card.tsx
  Header.tsx   imports Logo
  Logo.tsx     used only by Header
```

## ✅ Correct

```text
components/
  Card.tsx
  header/
    Header.tsx
    Logo.tsx
```

When the whole kind folder would move along, the rule stays silent: a folder holding only `trip-list/` groups nothing. That holds for chains too, where each file is used only by files of the same tree.

```text
features/trip/
  index.tsx         imports TripList
  components/
    TripList.tsx    imports TripItem
    TripItem.tsx    used only by TripList, imports TripBadge
    TripBadge.tsx   used only by TripItem
```

## Options

```ts
{
  sourceRoot?: string;                    // default: "src"
  aliases?: { [prefix: string]: string }; // default: "@/" points to sourceRoot
  kindFolders?: string[];                 // default: same list as concern-folder-size
  ignoredFolders?: string[];              // default: ["components/ui"]
}
```

`sourceRoot` is relative to the directory the linter runs in. Files outside it, and `.test`, `.spec` and `.stories` files, are never checked.

`aliases` maps import prefixes to folders, like `paths` in `tsconfig.json`. `.test`, `.spec` and `.stories` files don't count as users. Imports are found by reading the files in `sourceRoot`, so a component that is only used outside it counts as unused. In editors, a changed import can take up to five seconds to show.

```ts
"tstr/single-use-file-grouping": ["error", { aliases: { "~/": "src" } }]
```
