import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { type OxlintTstrOptions, tstr } from "../../src/presets/linters/oxlint/tstr.ts";
import { type Diagnostic, parseOxlintReport } from "../oxlint-report.ts";

const PACKAGE_ROOT = join(import.meta.dirname, "../..");
const require = createRequire(import.meta.url);
const OXLINT_BIN = join(dirname(require.resolve("oxlint/package.json")), "bin/oxlint");
const TSC_BIN = join(dirname(require.resolve("typescript7/package.json", { paths: [join(PACKAGE_ROOT, "../..")] })), "bin/tsc");
const TSTR_SOURCE = join(PACKAGE_ROOT, "src/index.ts");

const packageJson = {
  dependencies: { react: "19", tailwindcss: "4" },
  devDependencies: {
    "@eslint-react/eslint-plugin": "5",
    "eslint-plugin-react-hooks": "7",
    "eslint-plugin-react-you-might-not-need-an-effect": "1",
    "eslint-plugin-unicorn": "80",
    "oxlint-tsgolint": "7",
    "typescript-eslint": "8",
  },
};

const tsconfig = {
  compilerOptions: {
    strict: true,
    noUncheckedIndexedAccess: true,
    noImplicitReturns: true,
    target: "es2023",
    lib: ["es2023", "dom", "dom.iterable"],
    module: "esnext",
    moduleResolution: "bundler",
    jsx: "react-jsx",
    noEmit: true,
    skipLibCheck: true,
    types: ["node"],
    typeRoots: ["../../../node_modules/@types"],
    paths: { "@/*": ["./src/*"] },
  },
};

interface Output {
  stdout: string;
  stderr: string;
}

function run(bin: string, args: string[], cwd: string): Promise<Output> {
  return new Promise((resolve, reject) => {
    const child = spawn("node", [bin, ...args], { cwd });
    const output = { stdout: "", stderr: "" };
    child.stdout.on("data", (chunk) => (output.stdout += String(chunk)));
    child.stderr.on("data", (chunk) => (output.stderr += String(chunk)));
    child.on("error", reject);
    child.on("close", () => {
      resolve(output);
    });
  });
}

/** Writes a project next to the package, so it resolves the same `node_modules`. */
export function createProject(files: Record<string, string>): string {
  const dir = mkdtempSync(join(PACKAGE_ROOT, ".tstr-test-"));
  const all = { "package.json": JSON.stringify(packageJson), "tsconfig.json": JSON.stringify(tsconfig), ...files };
  for (const [file, content] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), content);
  }
  return dir;
}

/** Everything the whole `tstr()` config reports. Files are named, since git, and so oxlint, ignores the folder. */
export async function lintProject(dir: string, files: string[], options: OxlintTstrOptions = {}): Promise<Diagnostic[]> {
  const config = JSON.stringify(tstr({ cwd: dir, style: true, ...options })).replaceAll('"@tstr/linter"', JSON.stringify(TSTR_SOURCE));
  writeFileSync(join(dir, "oxlint.config.ts"), `export default ${config};`);
  return parseOxlintReport(await run(OXLINT_BIN, ["--format", "json", ...files], dir)).diagnostics;
}

export async function typecheckProject(dir: string): Promise<string> {
  const { stdout, stderr } = await run(TSC_BIN, ["-p", "."], dir);
  return stdout + stderr;
}
