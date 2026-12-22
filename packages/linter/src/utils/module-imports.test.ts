import { mkdtempSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { parseImports, readImports } from "./module-imports.ts";

const loaded = (specifier: string) => ({ specifier, isStatic: true });
const lazy = (specifier: string) => ({ specifier, isStatic: false });

it.each([
  ['import a from "a";', [loaded("a")]],
  ['import "a";', [loaded("a")]],
  ['import { type A, b } from "a";', [loaded("a")]],
  ['import type { A } from "a";', [lazy("a")]],
  ['import { type A, type B } from "a";', [lazy("a")]],
  ['export * from "a";', [loaded("a")]],
  ['export { a, type B } from "a";', [loaded("a")]],
  ['export type { A } from "a";', [lazy("a")]],
  ["export const a = 1; export { a as b };", []],
  ['const a = import("a");', [lazy("a")]],
  ["const a = import(`a`);", [lazy("a")]],
  ["const a = import(`./${name}`);", []],
  ["const a = import(name);", []],
  ['const a = import("./a" + name);', []],
  ['const a = import(name + "./a");', []],
  ['export {} from "a";', []],
  ['// import "a";\nconst text = \'import "a"\';', []],
])("reads %s", (code, expected) => {
  expect(parseImports("file.ts", code)).toEqual(expected);
});

it("reads the imports at the start of a line in MDX", () => {
  const code = '# Post\n\nimport { Chart } from "./Chart";\nexport * from \'./meta\';\n\nTo import "a" in text, or <br>.\n\n<Chart />';
  expect(parseImports("post.mdx", code)).toEqual([loaded("./Chart"), loaded("./meta")]);
});

it("parses a file again only when it changed", () => {
  const dir = mkdtempSync(join(tmpdir(), "tstr-imports-"));
  try {
    const file = join(dir, "a.ts");
    writeFileSync(file, 'import "a";');
    const first = readImports(file);
    expect(first).toEqual([loaded("a")]);
    expect(readImports(file)).toBe(first);
    const { atime, mtime } = statSync(file);
    writeFileSync(file, 'import "longer";');
    utimesSync(file, atime, mtime);
    expect(readImports(file)).toEqual([loaded("longer")]);
    writeFileSync(file, 'import "change";');
    utimesSync(file, atime, new Date(mtime.getTime() + 1000));
    expect(readImports(file)).toEqual([loaded("change")]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
