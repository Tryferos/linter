import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const PACKAGE_DIR = join(import.meta.dirname, "../packages/linter");
const REPORT = join(PACKAGE_DIR, "reports/mutation/mutation.json");
const UNKILLED = new Set(["Survived", "NoCoverage"]);
const SOURCE_FILE = /^packages\/linter\/(src\/(?:rules\/[^/]+|utils)\/[^/]+?)(?:\.test)?\.ts$/;

interface Mutant {
  mutatorName: string;
  replacement?: string;
  status: string;
  location: { start: { line: number; column: number } };
}

interface Report {
  files: Record<string, { source: string; mutants: Mutant[] }>;
}

function changedSince(base: string): string[] {
  const diff = spawnSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" });
  if (diff.status !== 0) throw new Error(diff.stderr);
  const files = diff.stdout.split("\n").flatMap((path) => {
    const match = SOURCE_FILE.exec(path);
    return match?.[1] === undefined ? [] : [`${match[1]}.ts`];
  });
  return [...new Set(files)].filter((file) => !file.endsWith("index.ts") && existsSync(join(PACKAGE_DIR, file)));
}

function filesFor(args: string[]): string[] | null {
  const [flag, base] = args;
  if (flag === "--since") return changedSince(base ?? "origin/main");
  if (args.length === 0) return null;
  return args.map((arg) => (arg.endsWith(".ts") ? arg : `src/rules/${arg}/${arg}.ts`));
}

function runStryker(files: string[] | null): void {
  const stryker = join(dirname(createRequire(import.meta.url).resolve("@stryker-mutator/core/package.json", { paths: [PACKAGE_DIR] })), "bin/stryker.js");
  const mutate = files === null ? [] : ["--mutate", files.join(",")];
  const run = spawnSync("node", [stryker, "run", ...mutate], { cwd: PACKAGE_DIR, stdio: "inherit" });
  if (run.status !== 0) process.exit(run.status ?? 1);
}

function unkilledMutants(files: string[] | null): string[] {
  const report: Report = JSON.parse(readFileSync(REPORT, "utf8"));
  const mutated = Object.entries(report.files).filter(([file]) => files === null || files.includes(file));
  return mutated.flatMap(([file, { source, mutants }]) => {
    const lines = source.split("\n");
    return mutants
      .filter((mutant) => UNKILLED.has(mutant.status))
      .map(({ mutatorName, replacement, status, location: { start } }) => {
        const original = lines[start.line - 1]?.trim() ?? "";
        return `${file}:${start.line}:${start.column} ${status} ${mutatorName}\n  ${original}\n  → ${replacement ?? ""}`;
      });
  });
}

const files = filesFor(process.argv.slice(2));
if (files?.length === 0) {
  console.log("No changed rule or util files to mutate.");
  process.exit(0);
}
runStryker(files);
const unkilled = unkilledMutants(files);
if (unkilled.length > 0) {
  console.error(`\n${unkilled.length} mutant(s) not killed:\n\n${unkilled.join("\n\n")}`);
  process.exit(1);
}
console.log("\n✔ Every mutant killed.");
