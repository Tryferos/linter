import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import { expect, it } from "vitest";
import { parseExpression } from "../../test/parse.ts";
import { getJsxName, isIconName } from "./jsx-names.ts";

it.each([
  ["IconCheck", true],
  ["CheckIcon", true],
  ["SiteIconSet", false],
])("recognises %s as an icon: %s", (name, icon) => {
  expect(isIconName(name)).toBe(icon);
});

it("names namespaced elements", () => {
  const element = parseExpression("<svg:path />;");
  if (element.type !== AST_NODE_TYPES.JSXElement) throw new Error("Expected a JSX element");
  expect(getJsxName(element.openingElement.name)).toBe("svg:path");
});
