import { expect, it } from "vitest";
import { parseExpression } from "../../test/parse.ts";
import { getRenderedValues } from "./rendered-values.ts";

it.each([
  ["a;", ["a"]],
  ["a && b;", ["a", "b"]],
  ["a ?? b;", ["a", "b"]],
  ["test ? a : b;", ["a", "b"]],
  ["test ? a : other && b;", ["a", "other", "b"]],
])("finds what %s may render", (code, names) => {
  const rendered = getRenderedValues(parseExpression(code)).map((value) => "name" in value && value.name);
  expect(rendered).toEqual(names);
});
