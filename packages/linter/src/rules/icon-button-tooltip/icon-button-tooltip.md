# `tstr/icon-button-tooltip`

Require a tooltip on buttons that show an icon without text.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

An icon alone leaves readers guessing what the button does. An `aria-label` only helps screen readers; a tooltip tells everyone else.

## ❌ Incorrect

```tsx
<Button aria-label="Close"><IconX /></Button>
<Button><IconX /><span className="sr-only">Close</span></Button>
<Dialog.Close render={<Button />}><IconX /></Dialog.Close>
```

## ✅ Correct

```tsx
<Button><IconX /> Close</Button>
<IconButton tooltip="Close"><IconX /></IconButton>
<Tooltip.Trigger render={<Button aria-label="Close" />}><IconX /></Tooltip.Trigger>
```

The rule looks at what the button shows, not at its size or variant. Icons are `<svg>`, `<item.icon>` and components whose name starts with `Icon` or ends with `Icon`. Anything that might render text, like `{label}` or `<Label />`, counts as text, so those buttons are not reported.

## Options

```ts
{
  ignoredFolders?: string[]; // default: ["components/ui"]
  buttons?: string[];        // default: ["button", "Button", "IconButton"]
  tooltips?: string[];       // default: ["Tooltip", "TooltipTrigger", "Tooltip.Trigger"]
  tooltipProp?: string;      // default: "tooltip"
  hint?: string;             // default: "Add a tooltip that names the action."
}
```

A button has a tooltip when it has the `tooltipProp` or sits inside one of the `tooltips`. `hint` ends the message, to name your project's own component. Setting a list replaces its default.

```ts
"tstr/icon-button-tooltip": ["error", { hint: "Use IconButton from @/components/IconButton." }]
```
