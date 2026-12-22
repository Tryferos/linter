import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { DEFAULT_KIND_FOLDERS, getPathInside, getSourcePath, isInTestFolder, isTestFile, stripExtensions } from "./source-files.ts";

it("documents the default kind folders", () => {
  const docs = readFileSync(new URL("../rules/concern-folder-size/concern-folder-size.md", import.meta.url), "utf8");
  const documented = /kindFolders\?: string\[\]; \/\/ default: ([^}]*)\}/.exec(docs)?.[1]?.replaceAll(/\s*\/\/\s*/g, " ");
  expect(documented?.split(",").map((folder) => folder.trim())).toEqual(DEFAULT_KIND_FOLDERS);
});

it("recognises test files by their full extension", () => {
  expect(isTestFile("a.test.mts")).toBe(true);
  expect(isTestFile("a.test.tsx.snap")).toBe(false);
});

it("recognises test folders inside the project", () => {
  expect(["test/a.ts", "src/tests/a.ts", "__tests__/a.ts", "e2e/a.ts"].filter((file) => !isInTestFolder("/repo", file))).toEqual([]);
  expect(isInTestFolder("/repo/test/app", "/repo/test/app/src/a.ts")).toBe(false);
  expect(["src/latest/a.ts", "test.ts", "src/testing/a.ts"].filter((file) => isInTestFolder("/repo", file))).toEqual([]);
});

it("finds no path inside a root for its parent", () => {
  expect(getPathInside("/repo/src", "/repo")).toBeNull();
});

it("skips test files in the source root", () => {
  expect(getSourcePath({ cwd: "/repo", filename: "src/a.test.ts", sourceRoot: "src" })).toBeNull();
});

it("strips every extension from Windows paths", () => {
  expect(stripExtensions("src\\components\\Card.shared.tsx")).toBe("Card");
});
