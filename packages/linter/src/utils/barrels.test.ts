import { parse } from "@typescript-eslint/parser";
import { expect, it } from "vitest";
import { findBarrelExport } from "./barrels.ts";

it.each([
  ['export * from "./a";', "ExportAllDeclaration"],
  ['export { a } from "./a";', "ExportNamedDeclaration"],
  ['import { a } from "./a"; export { a };', "ExportNamedDeclaration"],
  ['import "./a";', undefined],
  ["", undefined],
  ['export * from "./a"; export const b = 1;', undefined],
  ['export * from "./a"; run();', undefined],
])("finds the re-export of `%s`", (code, type) => {
  expect(findBarrelExport(parse(code))?.type).toBe(type);
});
