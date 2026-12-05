# `tstr/no-process-env`

Disallow `process.env` and `import.meta.env` outside the environment module (`environment.ts` by default), and default values for environment variables inside it.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`process.env.X` is `string | undefined` everywhere it's read. A single environment module parses and validates every variable once at startup, exports typed values, and is the one place to look when a deploy misses a variable. A default value hides that miss: the deploy runs with a value nobody chose for it.

## ❌ Incorrect

```ts
// src/api/client.ts
const baseUrl = process.env.API_URL;
const { PORT } = process.env;
const mode = import.meta.env.MODE;

// src/environment.ts
export const port = process.env.PORT ?? "3000";
const { HOST = "localhost" } = process.env;
```

## ✅ Correct

```ts
// src/environment.ts
export const environment = envSchema.parse(process.env);

// src/api/client.ts
import { environment } from "../environment.ts";
const baseUrl = environment.API_URL;
```

## Options

```ts
{ allowedFiles?: string[] } // default: ["environment.ts"]
```

An entry matches a file whose path is equal to it or ends with `/<entry>`, so both `env.ts` and `src/config/env.ts` work.

```ts
"tstr/no-process-env": ["error", { allowedFiles: ["src/config/env.ts"] }]
```
