import { expect, it } from "vitest";
import { parseMember } from "../../test/parse.ts";
import { getMemberName } from "./static-name.ts";

it("names only string member keys", () => {
  expect(getMemberName(parseMember("a[1];"))).toBeNull();
});
