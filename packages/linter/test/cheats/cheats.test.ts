import { rmSync } from "node:fs";
import { relative } from "node:path";
import { ESLint } from "eslint";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tstr } from "../../src/presets/linters/eslint/tstr.ts";
import { createProject, lintProject } from "../fixes/project.ts";
import { cheats, honestCode, testCheats } from "./cheats.ts";

const cases = [
  ...cheats.map((cheat, index) => ({ ...cheat, file: `src/lib/cheat-${index}.ts` })),
  ...testCheats.map((cheat, index) => ({ ...cheat, file: `src/lib/cheat-${index}.test.ts` })),
];
const files = Object.fromEntries([...cases, ...honestCode].map(({ file, code }) => [file, code]));

type ReportsByFile = Map<string, string[]>;

let dir = "";
let reports: Record<"oxlint" | "eslint", ReportsByFile>;

function group(entries: [string, string][]): ReportsByFile {
  const byFile: ReportsByFile = new Map();
  for (const [file, rule] of entries) byFile.set(file, [...(byFile.get(file) ?? []), rule]);
  return byFile;
}

async function lintWithOxlint(): Promise<ReportsByFile> {
  const diagnostics = await lintProject(dir, Object.keys(files));
  return group(diagnostics.map(({ code, filename, message }) => [filename, code?.replace(/^.*\((.+)\)$/, "$1") ?? message]));
}

async function lintWithEslint(): Promise<ReportsByFile> {
  const eslint = new ESLint({ cwd: dir, overrideConfigFile: true, overrideConfig: await tstr({ cwd: dir, style: true }) });
  const results = await eslint.lintFiles(Object.keys(files));
  return group(
    results.flatMap(({ filePath, messages }) =>
      messages.map(({ ruleId, message }): [string, string] => [relative(dir, filePath), ruleId?.replace(/^.*\//, "") ?? message]),
    ),
  );
}

beforeAll(async () => {
  dir = createProject(files);
  const [oxlint, eslint] = await Promise.all([lintWithOxlint(), lintWithEslint()]);
  reports = { oxlint, eslint };
}, 60_000);

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe.each(["oxlint", "eslint"] as const)("%s", (linter) => {
  it.each(cases)("catches code that $name", ({ file, rule }) => {
    expect(reports[linter].get(file)).toContain(rule);
  });

  it.each(honestCode)("accepts $name", ({ file }) => {
    expect(reports[linter].get(file) ?? []).toEqual([]);
  });
});
