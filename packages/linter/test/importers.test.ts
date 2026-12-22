import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getImporters } from "../src/utils/importers.ts";

const GRAPH_AGE_MS = 5000;
const START_MS = 1_000_000;

let cwd = "";
let now = START_MS;

function writeFiles(files: Record<string, string>): void {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(join(cwd, dirname(file)), { recursive: true });
    writeFileSync(join(cwd, file), content);
  }
}

function importersOf(filename: string) {
  return getImporters({ cwd, filename, sourceRoot: "src", aliases: undefined })?.map((file) => file.slice(cwd.length + 1));
}

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-importers-"));
  now += GRAPH_AGE_MS;
  vi.spyOn(Date, "now").mockReturnValue(now);
  writeFiles({ "src/a.ts": "export const a = 1;" });
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(cwd, { recursive: true, force: true });
});

it("sees new importers once the cached graph is as old as its limit", () => {
  expect(importersOf("src/a.ts")).toEqual([]);
  writeFiles({ "src/b.ts": 'import { a } from "@/a"; export const b = a;' });
  expect(importersOf("src/a.ts")).toEqual([]);
  vi.spyOn(Date, "now").mockReturnValue(now + GRAPH_AGE_MS);
  expect(importersOf("src/a.ts")).toEqual(["src/b.ts"]);
});

it.each([
  ["src/lib/plain.js", "./lib/plain"],
  ["src/lib/view.jsx", "./lib/view"],
  ["src/lib/typed.ts", "./lib/typed.ts"],
  ["src/lib/module.mts", "./lib/module.mjs"],
  ["src/lib/common.cts", "./lib/common.cjs"],
  ["src/lib/script.mjs", "./lib/script"],
  ["src/lib/legacy.cjs", "./lib/legacy"],
  ["src/lib/compiled.ts", "./lib/compiled.js"],
  ["src/lib/ts/index.ts", "./lib/ts"],
  ["src/lib/tsx/index.tsx", "./lib/tsx"],
  ["src/lib/js/index.js", "./lib/js"],
  ["src/lib/jsx/index.jsx", "./lib/jsx"],
])("resolves %s from %s", (file, specifier) => {
  writeFiles({ [file]: "", "src/main.ts": `import x from "${specifier}";` });
  expect(importersOf(file)).toEqual(["src/main.ts"]);
});

it("reads every import form", () => {
  writeFiles({
    "src/b.ts": "",
    "src/c.ts": "",
    "src/main.ts": 'import ("./a"); const b = import( "./b"); export * from"./c";',
  });
  expect([importersOf("src/a.ts"), importersOf("src/b.ts"), importersOf("src/c.ts")]).toEqual([
    ["src/main.ts"],
    ["src/main.ts"],
    ["src/main.ts"],
  ]);
});

it("reads `.js` only as an extension", () => {
  writeFiles({ "src/adoc.ts": "", "src/main.ts": 'import x from "./a.jsdoc";' });
  expect(importersOf("src/adoc.ts")).toEqual([]);
});

it("reads nested folders but not node_modules", () => {
  writeFiles({
    "src/deep/user.ts": 'import { a } from "../a";',
    "src/node_modules/pkg/user.ts": 'import { a } from "../../a";',
  });
  expect(importersOf("src/a.ts")).toEqual(["src/deep/user.ts"]);
});

it("reads neither hidden folders nor the build output in the project root", () => {
  writeFiles({
    "package.json": "{}",
    "src/a.ts": "",
    "src/build/user.ts": 'import "../a";',
    ".claude/worktrees/w/user.ts": 'import "@/src/a";',
    ".next/user.js": 'import "@/src/a";',
    "dist/user.js": 'import "../src/a";',
    "build/user.js": 'import "../src/a";',
    "out/user.js": 'import "../src/a";',
    "coverage/user.js": 'import "../src/a";',
  });
  const importers = getImporters({ cwd, filename: "src/a.ts", sourceRoot: ".", aliases: undefined });
  expect(importers).toEqual([join(cwd, "src/build/user.ts")]);
});

it("reads folders named like build output in a source root that is not the project root", () => {
  writeFiles({ "src/build/user.ts": 'import "../a";' });
  expect(importersOf("src/a.ts")).toEqual(["src/build/user.ts"]);
});

it("reads only imports that run", () => {
  writeFiles({ "src/main.ts": '// import "./a";\nconst text = `import "./a"`;' });
  expect(importersOf("src/a.ts")).toEqual([]);
});

it("picks the longest alias that matches", () => {
  writeFiles({ "src/ui/a.ts": "", "design/a.ts": "", "src/main.ts": 'import "@/ui/a";' });
  const aliases = { "@/": "src", "@/ui/": "design" };
  const query = (sourceRoot: string, filename: string) => getImporters({ cwd, filename, sourceRoot, aliases });
  expect(query("src", "src/ui/a.ts")).toEqual([]);
  expect(query(".", "design/a.ts")).toEqual([join(cwd, "src/main.ts")]);
});

it("ignores self imports and unresolved imports", () => {
  writeFiles({ "src/a.ts": 'import "./a"; import "@/missing"; import "react";' });
  expect(importersOf("src/a.ts")).toEqual([]);
});

it("returns null without a source root", () => {
  expect(getImporters({ cwd, filename: "lib/a.ts", sourceRoot: "lib", aliases: undefined })).toBeNull();
});
