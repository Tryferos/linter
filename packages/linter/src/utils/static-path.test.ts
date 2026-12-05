import { expect, it } from "vitest";
import { parseExpression } from "../../test/parse.ts";
import { getStaticPath } from "./static-path.ts";

it("marks dynamic members in static paths", () => {
  expect(getStaticPath(parseExpression("a[b];"))).toBe("a.?");
});
