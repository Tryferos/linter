import { isAbsolute, posix, relative, resolve } from "node:path";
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

const TEST_FOLDER = /(?:^|\/)(?:__tests__|tests?|e2e)\//;

/** Whether a file is in a folder like `test/`, where not every project names its tests `.test`. */
export function isInTestFolder(cwd: string, filename: string): boolean {
  return TEST_FOLDER.test(normalizePath(relative(cwd, filename)));
}

interface LintedFile {
  cwd: string;
  filename: string;
  sourceRoot: string;
}

export function getPathInside(root: string, file: string): string | null {
  const path = normalizePath(relative(root, file));
  // Stryker disable next-line ConditionalExpression: relative() returns an absolute path only across Windows drives.
  const isOutside = path === ".." || path.startsWith("../") || isAbsolute(path);
  return isOutside ? null : path;
}

/** Path inside the source root, or null for files outside it and for test files. */
export function getSourcePath({ cwd, filename, sourceRoot }: LintedFile): string | null {
  if (isTestFile(filename)) return null;
  return getPathInside(resolve(cwd, sourceRoot), resolve(cwd, filename));
}

export function stripExtensions(file: string): string {
  return posix.basename(normalizePath(file)).replace(/\..*/, "");
}
