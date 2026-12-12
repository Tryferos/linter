# `tstr/no-literal-offset`

Disallow numeric animation offsets like `{ y: 12 }` in files that import an animation library. Use named offsets from a shared module.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`y: 8`, `y: 12` and `x: -4` scattered across components drift apart, so the same entrance rises by different amounts on different screens. A shared module names each offset, keeps motion consistent, and makes retuning a one-line change.

## ❌ Incorrect

```tsx
import { motion } from "motion/react";

<motion.div initial={{ opacity: 0, y: 12 }} exit={{ x: -4 }} />;
```

## ✅ Correct

```tsx
// src/data/motion.tokens.ts
export const motionOffsets = { rise: 12, nudge: -4 } as const;

import { motion } from "motion/react";

<motion.div initial={{ opacity: 0, y: motionOffsets.rise }} exit={{ x: motionOffsets.nudge }} />;
```

`0` is allowed, so `animate={{ y: 0 }}` stays valid. Files that import none of `modules` are not checked, so `{ x: 12, y: 4 }` as a point is fine.

## Options

```ts
{
  properties?: string[];   // default: x, y
  modules?: string[];      // default: motion, motion/react, motion/react-m, motion/react-client, framer-motion
  allowedFiles?: string[]; // default: none. Files that define the offsets
}
```

```ts
"tstr/no-literal-offset": ["error", { properties: ["x", "y", "translateX"], modules: ["motion/react", "animejs"] }]
```

An `allowedFiles` entry matches a file whose path is equal to it or ends with `/<entry>`, so both `motion.tokens.ts` and `src/data/motion.tokens.ts` work.
