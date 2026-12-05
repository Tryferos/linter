import { expect, it } from "vitest";
import { parseExpression } from "../../test/parse.ts";
import { getNumberLiteral } from "./number-literal.ts";

it("reads only number literals", () => {
  expect(getNumberLiteral(parseExpression('"1";'))).toBeNull();
});
