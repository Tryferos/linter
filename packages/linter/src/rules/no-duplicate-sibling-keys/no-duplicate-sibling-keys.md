# `tstr/no-duplicate-sibling-keys`

Disallow the same `key` on two elements written next to each other.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Keys identify an element among its siblings, also outside of lists. A key that restarts an animation, like `key={presses}`, works on one element. When a sibling uses the same value, React sees two elements with one identity and can duplicate or drop either of them. `react/jsx-key` only asks for keys in lists, and React warns only once both elements are on screen.

## ❌ Incorrect

```tsx
<svg>
  <Body key={presses} />
  {isExcited && <Emote key={presses} />}
</svg>
```

## ✅ Correct

```tsx
<svg>
  <Body key={`body-${presses}`} />
  {isExcited && <Emote key={`emote-${presses}`} />}
</svg>
```

## Details

Keys are compared as they are written, and a string equals the number with the same digits, as in React. Elements behind `&&`, `??` and a condition are compared with the other children, even when their conditions exclude each other. The two sides of one condition may share a key, because only one of them renders.

Elements from `.map` and elements in a nested fragment have their own set of keys, so they are not compared with the elements around them.

The rule has no options. The `explicit-behavior` preset turns it on.
