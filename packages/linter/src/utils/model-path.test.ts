import { expect, it } from "vitest";
import { getModelFileName } from "./model-path.ts";

it.each([
  ["models/user.model", "user"],
  ["src/models/user.model.ts", "user"],
  ["models/blog/blog-post.model", "blog-post"],
  ["models/user.model.tsx", null],
  ["models/a/b/user.model", null],
  ["view-models/user.model", null],
])("reads the model name of %s", (path, name) => {
  expect(getModelFileName(path)).toBe(name);
});
