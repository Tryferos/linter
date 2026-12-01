# `tstr/no-literal-duration`

Disallow numeric duration literals in duration properties, JSX props and timer calls. Use named durations from a shared module.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`200`, `250` and `300` scattered across components drift apart, and nobody knows which one is "the fast animation". A shared `Duration` module gives each timing a name, keeps motion consistent, and makes retuning a one-line change.

## ❌ Incorrect

```tsx
const transition = { duration: 300 };
useQuery({ queryKey, queryFn, staleTime: 60000 });
setTimeout(close, 3000);
<Toast duration={5000} />;
```

## ✅ Correct

```tsx
// src/lib/duration.ts
export const Duration = { Fast: 150, Base: 300, Toast: 5000, Minute: 60_000 } as const;

const transition = { duration: Duration.Base };
useQuery({ queryKey, queryFn, staleTime: Duration.Minute });
setTimeout(close, Duration.Toast);
<Toast duration={Duration.Toast} />;
```

`0` is allowed, so `setTimeout(fn, 0)` stays valid.

## Options

```ts
{
  properties?: string[]; // default: duration, delay, timeout, interval, debounce, throttle, staleTime, gcTime, ttl, maxAge
  functions?: string[];  // default: setTimeout, setInterval (second argument is checked)
}
```

`properties` are checked in object literals, assignments and JSX props.

```ts
"tstr/no-literal-duration": ["error", { properties: ["duration", "wait"], functions: ["setTimeout", "debounce"] }]
```
