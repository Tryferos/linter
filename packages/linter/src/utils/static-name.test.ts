import { expect, it } from "vitest";
import { parseExpression, parseMember } from "../../test/parse.ts";
import { getMemberName, isIdentifier } from "./static-name.ts";

it("names only string member keys", () => {
  expect(getMemberName(parseMember("a[1];"))).toBeNull();
});

it("tells identifiers from other nodes and missing ones", () => {
  expect(isIdentifier(parseExpression("a;"))).toBe(true);
  expect(isIdentifier(parseExpression("1;"))).toBe(false);
  expect(isIdentifier(null)).toBe(false);
});
