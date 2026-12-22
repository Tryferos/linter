# `tstr/no-raw-fetch`

Disallow calling the global `fetch` outside the API client module (`api-client.ts` by default).

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Base URLs, auth headers, error mapping, retries and response validation belong in one place. Scattered `fetch` calls each re-implement them slightly differently, and none of them can be changed together.

## ❌ Incorrect

```ts
// src/users/get-user.ts
const response = await fetch(`/api/users/${id}`);
const user = await response.json();
```

## ✅ Correct

```ts
// src/lib/api-client.ts
export async function get<T>(path: string, schema: Schema<T>): Promise<T> {
  const response = await fetch(`${environment.API_URL}${path}`, { headers: authHeaders() });
  return schema.parse(await response.json());
}

// src/users/get-user.ts
const user = await apiClient.get(`/users/${id}`, userSchema);
```

`fetch` on `globalThis`, `window` and `self` counts as well. A function named `fetch` that the file declares or imports does not.

## Options

```ts
{ allowedFiles?: string[] } // default: ["api-client.ts"]
```

An entry matches a file whose path is equal to it or ends with `/<entry>`.

```ts
"tstr/no-raw-fetch": ["error", { allowedFiles: ["src/lib/http.ts"] }]
```
