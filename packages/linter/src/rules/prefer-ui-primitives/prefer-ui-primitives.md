# `tstr/prefer-ui-primitives`

Disallow HTML elements that a UI primitive replaces, like `<button>` when `components/ui` has a `Button`.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

A raw `<button>` next to the design system's `Button` looks and behaves a little differently, and a theme change never reaches it. Once a primitive exists, every screen should go through it.

## ❌ Incorrect

```tsx
// src/components/ui/button.tsx exists
<button onClick={save}>Save</button>
```

## ✅ Correct

```tsx
import { Button } from "@/components/ui/button";

<Button onClick={save}>Save</Button>
```

An element is reported only when its primitive is there: `<button>` needs `button.tsx` or `Button.tsx`, `<select>` needs `native-select.tsx` or `NativeSelect.tsx`. Files in the primitive folders build the primitives, so they may use the elements. An element passed to a prop, like `render={<button />}` or `render={(props) => <button {...props} />}`, only picks what a primitive renders as, so it is allowed.

| Element | Primitive | File |
| ------- | --------- | ---- |
| `<button>` | `Button` | `button.tsx` |
| `<dialog>` | `Dialog` | `dialog.tsx` |
| `<hr>` | `Separator` | `separator.tsx` |
| `<input>` | `Input` | `input.tsx` |
| `<kbd>` | `Kbd` | `kbd.tsx` |
| `<label>` | `Label` | `label.tsx` |
| `<progress>` | `Progress` | `progress.tsx` |
| `<select>` | `NativeSelect` | `native-select.tsx` |
| `<table>` | `Table` | `table.tsx` |
| `<textarea>` | `Textarea` | `textarea.tsx` |

## Options

```ts
{
  sourceRoot?: string; // default "src"
  primitiveFolders?: string[]; // relative to sourceRoot; default ["components/ui"]
  primitives?: Record<string, string>; // element → primitive; replaces the table above
}
```

The `design-system` preset takes `sourceRoot` and `primitiveFolders` from the layout (`sourceRoot` and `vendored`).

```ts
"tstr/prefer-ui-primitives": ["error", { primitives: { button: "Button", a: "Link" } }]
```
