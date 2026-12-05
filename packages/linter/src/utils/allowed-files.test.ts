import { expect, it } from "vitest";
import { isAllowedFile } from "./allowed-files.ts";

it("allows Windows paths", () => {
  expect(isAllowedFile("src\\app\\config.ts", ["app/config.ts"])).toBe(true);
});

it("allows a file matching any of the allowed files", () => {
  expect(isAllowedFile("a.ts", ["a.ts", "b.ts"])).toBe(true);
});
