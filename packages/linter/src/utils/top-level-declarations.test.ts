import { parse } from "@typescript-eslint/parser";
import { expect, it } from "vitest";
import { getTopLevelFunctions } from "./top-level-declarations.ts";

function functionsOf(code: string) {
  return parse(code).body.flatMap(getTopLevelFunctions).map(({ name, exported }) => ({ name, exported }));
}

it("finds default exported functions", () => {
  expect(functionsOf("export default function Card() {}")).toEqual([{ name: "Card", exported: true }]);
});

it("skips anonymous default functions", () => {
  expect(functionsOf("export default function () {}")).toEqual([]);
});

it("skips destructured and uninitialised variables", () => {
  expect(functionsOf("const { a } = () => {};\nlet b;")).toEqual([]);
});
