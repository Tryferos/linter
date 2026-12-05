import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { noEnum } from "../rules/no-enum/no-enum.ts";

const REPOSITORY_URL = "https://github.com/Tryferos/linter/blob/main/packages/linter/";
const PACKAGE_DIR = fileURLToPath(new URL("../../", import.meta.url));

it("links each rule to its docs", () => {
  const url = noEnum.meta.docs?.url ?? "";
  expect(url.startsWith(REPOSITORY_URL)).toBe(true);
  expect(url.slice(REPOSITORY_URL.length)).toBe("src/rules/no-enum/no-enum.md");
  expect(existsSync(`${PACKAGE_DIR}${url.slice(REPOSITORY_URL.length)}`)).toBe(true);
});
