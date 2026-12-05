import { expect, it } from "vitest";
import { globToRegExp } from "./globs.ts";

it("matches one character with `?`, except a slash", () => {
  expect(globToRegExp("a?c").test("abc")).toBe(true);
  expect(globToRegExp("a?c").test("a/c")).toBe(false);
});

it("matches alternatives literally", () => {
  expect(globToRegExp("{a.b,c}").test("a.b")).toBe(true);
  expect(globToRegExp("{a.b,c}").test("axb")).toBe(false);
});
