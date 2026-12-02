# `tstr/model-namespace-import`

Require model files to be imported, re-exported and used as a namespace named after the file.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

`userModel.isAdult(user)` says where the rule lives. With one name per model, every use of it can be found with a single search, and short function names don't clash between models.

## ❌ Incorrect

```ts
import { isAdult } from "@/models/user.model";
import * as user from "@/models/user.model";
import { userModel as rules } from "@/models";
export * from "./models/user.model";
const { isAdult } = userModel;
```

## ✅ Correct

```ts
import * as userModel from "@/models/user.model";
import * as blogPostModel from "@/models/blog/blog-post.model";
export * as userModel from "./models/user.model";

userModel.isAdult(user);
```

A model is a path ending in `models/<name>.model.ts` or `models/<folder>/<name>.model.ts`, in lowercase kebab-case (the `.ts` is optional in imports). The namespace is the file name in camelCase plus `Model`.

Renamed imports and destructuring are checked by name: anything ending in `Model` counts as a model.

## Options

None.
