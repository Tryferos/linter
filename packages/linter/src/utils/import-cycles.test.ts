import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { findImportCycle } from "./import-cycles.ts";

const GRAPH_AGE_MS = 5000;
const START_MS = 2_000_000;

let cwd = "";
let now = START_MS;

function writeFiles(files: Record<string, string>): void {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(join(cwd, dirname(file)), { recursive: true });
    writeFileSync(join(cwd, file), content);
  }
}

function cycleOf(filename: string, specifier: string, aliases?: Record<string, string>) {
  return findImportCycle({ cwd, filename, sourceRoot: "src", aliases, specifier });
}

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-cycles-"));
  now += GRAPH_AGE_MS;
  vi.spyOn(Date, "now").mockReturnValue(now);
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(cwd, { recursive: true, force: true });
});

it("lists the files from the import back to the importer", () => {
  writeFiles({ "src/a.ts": 'import "./b";', "src/b.ts": 'import { c } from "./c";', "src/c.ts": 'import { a } from "./a";' });
  expect(cycleOf("src/a.ts", "./b")).toEqual(["a.ts", "b.ts", "c.ts", "a.ts"]);
});

it("takes the shortest way back", () => {
  writeFiles({
    "src/a.ts": "",
    "src/b.ts": 'import "./c";\nimport "./a";',
    "src/c.ts": 'import "./a";',
  });
  expect(cycleOf("src/a.ts", "./b")).toEqual(["a.ts", "b.ts", "a.ts"]);
});

it("follows every runtime import form", () => {
  writeFiles({
    "src/a.ts": "",
    "src/b.ts": 'const b = 1; export * from "./c";',
    "src/c.ts": 'export {\n  d,\n} from "./d";',
    "src/d.ts": 'import d, { e } from "./e";',
    "src/e.ts": "import  './f';",
    "src/f.ts": 'import * as a from"./a";',
  });
  expect(cycleOf("src/a.ts", "./b")).toEqual(["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "a.ts"]);
});

it("visits each file once", () => {
  writeFiles({ "src/a.ts": "", "src/b.ts": 'import "./c";', "src/c.ts": 'import "./b";\nimport "./a";' });
  expect(cycleOf("src/a.ts", "./b")).toEqual(["a.ts", "b.ts", "c.ts", "a.ts"]);
});

it("skips type-only and dynamic imports", () => {
  writeFiles({
    "src/a.ts": "",
    "src/b.ts": 'import type { A } from "./a";\nexport type { A } from "./a";\nconst a = import("./a");',
    "src/d.ts": 'import { type A } from "./a";\n// import "./a";',
    "src/c.ts": "export const label = 'from ./a';\nexport const typed = \"./a\";",
  });
  expect(["./b", "./c", "./d"].map((specifier) => cycleOf("src/a.ts", specifier))).toEqual([null, null, null]);
});

it("resolves aliases and extensions", () => {
  writeFiles({ "src/a.ts": "", "src/lib/b.tsx": 'import { a } from "~/a.js";', "src/lib/c.ts": 'import "@/a";' });
  expect(cycleOf("src/a.ts", "~/lib/b", { "~/": "src" })).toEqual(["a.ts", "lib/b.tsx", "a.ts"]);
  expect(cycleOf("src/a.ts", "@/lib/c")).toEqual(["a.ts", "lib/c.ts", "a.ts"]);
});

it("returns null when the import doesn't lead back", () => {
  writeFiles({ "src/a.ts": "", "src/b.ts": 'import "./c"; import "react";', "src/c.ts": "" });
  expect(cycleOf("src/a.ts", "./b")).toBeNull();
  expect(cycleOf("src/a.ts", "./missing")).toBeNull();
  expect(cycleOf("src/a.ts", "react")).toBeNull();
});

it("returns null for files outside the graph", () => {
  writeFiles({ "src/b.ts": 'import "./a";', "src/a.ts": "" });
  expect(cycleOf("src/new.ts", "./b")).toBeNull();
  expect(findImportCycle({ cwd, filename: "lib/a.ts", sourceRoot: "lib", aliases: undefined, specifier: "./b" })).toBeNull();
});

it("sees new imports once the cached graph is as old as its limit", () => {
  writeFiles({ "src/a.ts": "", "src/b.ts": "" });
  expect(cycleOf("src/a.ts", "./b")).toBeNull();
  writeFiles({ "src/b.ts": 'import "./a";' });
  expect(cycleOf("src/a.ts", "./b")).toBeNull();
  vi.spyOn(Date, "now").mockReturnValue(now + GRAPH_AGE_MS);
  expect(cycleOf("src/a.ts", "./b")).toEqual(["a.ts", "b.ts", "a.ts"]);
});
