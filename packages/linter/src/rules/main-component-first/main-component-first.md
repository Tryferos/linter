# `tstr/main-component-first`

Require a component file to start with the exported component it is named after, export no other component, keep the helpers below it small, and keep JSX out of variables.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

The component you opened the file for should be the first thing you read. Helpers above it push it down the page, and a large helper is a second component hiding in the wrong file. A second exported component can't be found from the JSX that uses it, because its file has another name. JSX stored in a variable inside a component is a nameless component: it has no props to read and no name to find; make it a component or write it where it is rendered.

## ❌ Incorrect

```tsx
// src/components/UserCard.tsx
function Avatar() {
  return <img />;
}

export function UserCard() {
  return <Avatar />;
}

export function UserBadge() {
  return <span />;
}
```

```tsx
// src/components/UserCard.tsx
export function UserCard({ user }: Props) {
  const avatar = <img src={user.avatar} />;
  return user.isAdmin ? <Admin>{avatar}</Admin> : avatar;
}
```

## ✅ Correct

```tsx
// src/components/UserCard.tsx
export function UserCard() {
  return <Avatar />;
}

function Avatar() {
  return <img />;
}
```

```tsx
// src/components/UserCard.tsx
export function UserCard({ user }: Props) {
  if (user.isAdmin) {
    return (
      <Admin>
        <UserCardAvatar user={user} />
      </Admin>
    );
  }
  return <UserCardAvatar user={user} />;
}
```

The component name is the file name up to the first dot, so `UserCard.shared.tsx` must start with `UserCard`. A lowercase file name is turned into PascalCase whole, so `workouts.tab.tsx` must start with `WorkoutsTab` and `user-card.tsx` with `UserCard`. Only top-level functions and arrow functions count; types, imports and constants may come first. Exported functions whose name starts with the component's name, such as `UserCardSkeleton`, may be any length. Any other exported PascalCase function is a second component and is reported. A variable inside a PascalCase top-level function is reported when its value is JSX, or a `?:` or `&&` that yields JSX.

## Options

```ts
{
  componentFolders?: string[]; // default: ["components"]
  ignoredFolders?: string[];   // default: ["components/ui"]
  maxHelperLines?: number;     // default: 30
}
```

Only `.tsx` files inside a component folder are checked. An entry matches whole path segments, so `components` matches `src/components/Card.tsx` but not `src/my-components/Card.tsx`, and `ui/views` works too. Files in `ignoredFolders` are skipped; the default is shadcn's folder, whose generated code has its own conventions.

```ts
"tstr/main-component-first": ["error", { maxHelperLines: 15 }]
```

File names must match component names exactly. Add folders that use another convention to `ignoredFolders`.
