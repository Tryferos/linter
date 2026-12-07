# `tstr/cognitive-complexity`

Limit the cognitive complexity of each function. A `switch` counts as 1, and its cases add no nesting.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Every branch, loop and nested condition is one more thing to hold in your head while reading a function. A limit keeps functions small enough to understand at once.

It counts like SonarSource's cognitive complexity, with one change: the cases of a `switch` are not a nesting level. A `switch` that picks one branch per value, like a state machine, reads as a flat list, so an `if` inside a case costs 1, not 2.

## ❌ Incorrect

```ts
// max: 2
function price(order) {
  if (order.items) {          // +1
    for (const item of order.items) { // +2 (nesting 1)
      if (item.free) continue;        // +3 (nesting 2)
    }
  }
}
```

## ✅ Correct

```ts
// max: 10, complexity 4
function next(state, event) {
  switch (state) {            // +1
    case "idle":
      if (event === "start") return "running"; // +1
      return state;
    case "running":
      if (event === "pause") return "paused";  // +1
      if (event === "stop") return "idle";     // +1
      return state;
  }
}
```

## Options

```ts
{
  max?: number; // default: 10
}
```

What adds to the complexity:

- `if`, `for`, `for…in`, `for…of`, `while`, `do…while`, `switch`, `catch` and `? :`: 1, plus 1 for each enclosing `if`, `else`, loop, `catch` or `? :` branch inside the same function.
- `else if`, `else` and a labeled `break` or `continue`: 1.
- Each run of `&&`: 1. `||` and `??` add nothing, and neither does a `&&` chain rendered directly in JSX, like `{open && <Menu />}`.

Each function is counted on its own: a nested function starts again at nesting 0, and its complexity doesn't add to the outer one's.
