# `tstr/icon-size-classes`

Disallow the `size` prop on icons. Size them with a `size-*` class.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A `size` prop takes any pixel value, so icons drift off the theme's spacing scale. A class stays on the scale and can change per breakpoint.

## ❌ Incorrect

```tsx
<IconCheck size={20} />
<CheckIcon size={20} />
<Lucide.CheckIcon size={20} />
```

## ✅ Correct

```tsx
<IconCheck className="size-5" />
<IconButton size="icon-sm" tooltip="Copy" />
```

A component counts as an icon when its name starts with `Icon` or ends with `Icon`, like `IconCheck` and `CheckIcon`.

## Options

```ts
{
  ignoredComponents?: string[]; // default: ["IconButton"]
}
```

Components in `ignoredComponents` are named like an icon but are not one, so they may take a `size` prop. Setting the option replaces the default.

```ts
"tstr/icon-size-classes": ["error", { ignoredComponents: ["IconButton", "IconLink"] }]
```
