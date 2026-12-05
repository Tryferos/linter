import { basename, relative, resolve } from "node:path";
import { normalizePath } from "./folders.ts";

export const DEFAULT_SOURCE_ROOT = "src";
export const sourceRootSchema = { type: "string", minLength: 1 } as const;

export const DEFAULT_KIND_FOLDERS = [
  "actions",
  "components",
  "data",
  "errors",
  "hooks",
  "lib",
  "middleware",
  "models",
  "parsers",
  "providers",
  "queries",
  "schemas",
  "shared",
  "stores",
  "tables",
  "types",
  "ui",
  "utils",
];

const TEST_FILE = /\.(test|spec|stories)\.[cm]?[jt]sx?$/;

export function isTestFile(filename: string): boolean {
  return TEST_FILE.test(filename);
}

interface LintedFile {
  cwd: string;
  filename: string;
  sourceRoot: string;
}

/** Path inside the source root, or null for files outside it and for test files. */
export function getSourcePath({ cwd, filename, sourceRoot }: LintedFile): string | null {
  const path = normalizePath(relative(resolve(cwd, sourceRoot), resolve(cwd, filename)));
  const isOutside = path === ".." || path.startsWith("../") || resolve(path) === path;
  return isOutside || isTestFile(path) ? null : path;
}

export function stripExtensions(file: string): string {
  return basename(file).replace(/\..*/, "");
}
