# `tstr/no-restricted-effect-calls`

Disallow calls in effects that have a better place, such as data fetching.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Fetching in an effect starts only after the first render, so the page shows a spinner it didn't need. Each component that mounts fetches again, and responses that arrive out of order overwrite newer data unless every effect handles cleanup by hand. A data library caches, deduplicates and cancels requests, and a framework loader or server component starts them before rendering. The same goes for other work a project moves out of effects: name the calls and where they belong instead.

## ❌ Incorrect

```tsx
function Profile({ id }: { id: string }) {
  const [user, setUser] = useState<User>();
  useEffect(() => {
    apiClient.get(`/users/${id}`).then(setUser);
  }, [id]);
}
```

## ✅ Correct

```tsx
function Profile({ id }: { id: string }) {
  const { data: user } = useQuery({ queryKey: ["user", id], queryFn: () => apiClient.get(`/users/${id}`) });
}
```

Calls anywhere inside the callback of `useEffect` or `useLayoutEffect`, `React.` ones included, are checked, also inside functions the callback defines. A call's path is its callee written out, like `fetch`, `axios.get` or `window.matchMedia`.

## Options

```ts
{
  restricted?: {
    calls: string[]; // call paths; `*` matches any part, like `axios.*`
    use: string;     // where the work belongs instead, shown in the message
  }[];
}
```

The default reports data fetching: `fetch`, `window.fetch`, `globalThis.fetch`, `axios`, `axios.*`, `ky`, `ky.*` and `apiClient.*`. Passing `restricted` replaces it, so list fetching again to keep it:

```ts
"tstr/no-restricted-effect-calls": ["error", {
  restricted: [
    { calls: ["fetch", "http.*"], use: "Fetch with TanStack Query." },
    { calls: ["localStorage.getItem", "*.matchMedia"], use: "Read browser state with useSyncExternalStore." },
    { calls: ["router.push", "router.replace"], use: "Navigate in the event handler that caused it." },
  ],
}]
```
