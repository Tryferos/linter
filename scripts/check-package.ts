import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Installs the packed package next to nothing but oxlint, as a project would, and runs it there. */

const ROOT = join(import.meta.dirname, "..");
const PACKAGE_DIR = join(ROOT, "packages/linter");
const TSC_BIN = join(ROOT, "node_modules/typescript7/bin/tsc");
/** Only projects that lint with ESLint need these. */
const UNWANTED = ["eslint", "typescript", "@typescript-eslint/utils", "@typescript-eslint/parser"];

interface Output {
  status: number | null;
  text: string;
}

function run(command: string, args: string[], cwd: string): Output {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd, encoding: "utf8" });
  return { status, text: `${stdout}${stderr}` };
}

function runOrThrow(command: string, args: string[], cwd: string): string {
  const { status, text } = run(command, args, cwd);
  if (status !== 0) throw new Error(`${command} ${args.join(" ")} failed:\n${text}`);
  return text;
}

function readOxlintVersion(): string {
  const manifest: { devDependencies: { oxlint: string } } = JSON.parse(readFileSync(join(PACKAGE_DIR, "package.json"), "utf8"));
  return manifest.devDependencies.oxlint;
}

function createProject(dir: string): void {
  const [tarball] = readdirSync(dir).filter((file) => file.endsWith(".tgz"));
  const devDependencies = { "@tstr/linter": `file:./${tarball}`, oxlint: readOxlintVersion() };
  const compilerOptions = { strict: true, module: "nodenext", target: "es2023", lib: ["es2023", "dom"], noEmit: true, skipLibCheck: false };
  const files = {
    "package.json": JSON.stringify({ name: "consumer", private: true, type: "module", devDependencies }),
    "tsconfig.json": JSON.stringify({ compilerOptions, files: ["oxlint.config.ts"] }),
    "oxlint.config.ts": 'import { defineConfig } from "oxlint";\nimport { tstr } from "@tstr/linter/oxlint";\n\nexport default defineConfig(tstr());\n',
    "bad.ts": "/* eslint-disable */\nexport enum Role {\n  Admin = 1,\n}\n",
  };
  for (const [file, content] of Object.entries(files)) writeFileSync(join(dir, file), content);
}

function findProblems(dir: string): string[] {
  const installed = UNWANTED.filter((name) => existsSync(join(dir, "node_modules", name)));
  const lint = run("npx", ["oxlint", "bad.ts"], dir);
  const doctor = run("npx", ["tstr", "doctor"], dir);
  const types = run("node", [TSC_BIN, "-p", "."], dir);
  return [
    ...installed.map((name) => `Installing it for oxlint also installs ${name}.`),
    ...(lint.text.includes("no-unjustified-disable") ? [] : [`oxlint doesn't run the rules:\n${lint.text}`]),
    ...(doctor.text.includes("Presets of tstr() in oxlint") ? [] : [`\`tstr doctor\` doesn't run:\n${doctor.text}`]),
    ...(types.status === 0 ? [] : [`The published types don't compile:\n${types.text}`]),
  ];
}

const dir = mkdtempSync(join(tmpdir(), "tstr-package-"));
try {
  runOrThrow("npm", ["pack", "--silent", "--pack-destination", dir], PACKAGE_DIR);
  createProject(dir);
  runOrThrow("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], dir);
  const problems = findProblems(dir);
  if (problems.length > 0) {
    console.error(problems.join("\n\n"));
    process.exitCode = 1;
  } else {
    console.log("✔ The packed package works with only oxlint installed.");
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
