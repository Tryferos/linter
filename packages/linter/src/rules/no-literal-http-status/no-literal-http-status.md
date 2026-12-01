# `tstr/no-literal-http-status`

Disallow numeric HTTP status literals (`100`–`599`) in status properties, comparisons and status methods. Use named constants from a shared module.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`404`, `409` and `422` are easy to mix up and impossible to search for by meaning. A shared `HttpStatus` module gives each code a name, keeps client and server in agreement, and makes "where do we return Conflict?" a single search.

## ❌ Incorrect

```ts
return Response.json(body, { status: 404 });
res.status(201).json(user);
res.statusCode = 302;
if (response.status === 401) {}
switch (response.status) { case 403: ... }
```

## ✅ Correct

```ts
// src/lib/http-status.ts
export const HttpStatus = { Ok: 200, Created: 201, NotFound: 404 } as const;

return Response.json(body, { status: HttpStatus.NotFound });
res.status(HttpStatus.Created).json(user);
```

Numbers outside `100`–`599` are ignored, so a domain field like `{ status: 1 }` is not reported.

## Options

```ts
{
  properties?: string[]; // default: ["status", "statusCode"]
  methods?: string[];    // default: ["status", "sendStatus"]
}
```

`properties` are checked in object literals, assignments, equality checks and `switch` discriminants. `methods` are checked on their first argument.

```ts
"tstr/no-literal-http-status": ["error", { properties: ["status", "httpStatus"], methods: ["status", "code"] }]
```
