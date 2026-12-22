import { parseForESLint } from "@typescript-eslint/parser";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";
import { describe, expect, it } from "vitest";
import { parseExpression } from "../../test/parse.ts";
import { findParameter, findVariable, getRootIdentifier, isDeclaredInFile } from "./scopes.ts";

/** The scope of the last function in `code`, or the module's without one. */
function getInnermostScope(code: string): Scope.Scope {
  const { scopeManager } = parseForESLint(code, { sourceType: "module" });
  const scope = scopeManager.scopes.at(-1);
  if (scope === undefined) throw new Error("Expected a scope");
  return scope;
}

describe("findVariable", () => {
  it("finds a variable in the scope and in the ones around it", () => {
    const scope = getInnermostScope("const outer = 1; function run(inner) {}");
    expect(findVariable(scope, "inner")?.scope.type).toBe("function");
    expect(findVariable(scope, "outer")?.scope.type).toBe("module");
  });

  it("finds no names that the file doesn't declare", () => {
    const scope = getInnermostScope("function run() {}");
    expect(findVariable(scope, "missing")).toBeUndefined();
    expect(findVariable(scope, "arguments")).toBeUndefined();
  });
});

describe("findParameter", () => {
  it("finds parameters and nothing else", () => {
    const scope = getInnermostScope("const outer = 1; function run(inner) { var inner; }");
    expect(findParameter(scope, "inner")?.name.type).toBe("Identifier");
    expect(findParameter(scope, "outer")).toBeUndefined();
    expect(findParameter(scope, "missing")).toBeUndefined();
  });
});

describe("getRootIdentifier", () => {
  it.each([
    ["trip;", "trip"],
    ["trip.days.length;", "trip"],
    ["trip[0].name;", "trip"],
    ["load().name;", undefined],
    ["1;", undefined],
  ])("reads the start of `%s`", (code, name) => {
    expect(getRootIdentifier(parseExpression(code))?.name).toBe(name);
  });
});

describe("isDeclaredInFile", () => {
  const scope = getInnermostScope("import { fetch } from './fetch'; function run() {}");

  it.each([
    ["fetch;", true],
    ["fetch.retry;", true],
    ["console.log;", false],
    ["load().fetch;", false],
  ])("checks `%s`", (code, isDeclared) => {
    expect(isDeclaredInFile(parseExpression(code), scope)).toBe(isDeclared);
  });
});
