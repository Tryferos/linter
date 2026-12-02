# `tstr/props-above-component`

Require components to destructure their props, typed with a named type that is declared directly above them.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A component's props are its API. Destructured in the signature and typed right above it, they can be read in one place, under a name you can predict: `Props` for the component the file is named after, `<Name>Props` for any other.

## ❌ Incorrect

```tsx
// src/components/UserCard.tsx
export function UserCard(props: Props) {}

export function UserCard({ name }: { name: string }) {}

type Props = { name: string };
const gap = 4;
export function UserCard({ name }: Props) {}
```

## ✅ Correct

```tsx
// src/components/UserCard.tsx
type Props = { name: string };
export function UserCard({ name }: Props) {
  return <Avatar label={name} />;
}

type AvatarProps = { label: string };
function Avatar({ label }: AvatarProps) {
  return <img alt={label} />;
}
```

A component is a top-level function or arrow function whose name starts with a capital letter. Components without props are ignored, and a props type imported from another file only has to have the right name. The position check covers `type` aliases, not interfaces.

## Options

```ts
{
  componentFolders?: string[]; // default: ["components"]
  ignoredFolders?: string[];   // default: ["components/ui"]
}
```

Only `.tsx` files inside a component folder are checked. An entry matches whole path segments, so `components` matches `src/components/Card.tsx` but not `src/my-components/Card.tsx`, and `ui/views` works too. Files in `ignoredFolders` are skipped; the default is shadcn's folder, whose generated code has its own conventions.

```ts
"tstr/props-above-component": ["error", { componentFolders: ["components", "views"] }]
```
