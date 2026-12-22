import { existsSync, readFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { createPathsMatcher, parseTsconfig, type TsConfigJsonResolved } from "get-tsconfig";
import type { Layout } from "../presets/layout.ts";
import { normalizePath } from "./folders.ts";
import { type Aliases, findAlias } from "./importers.ts";
import { notify } from "./notices.ts";

/** What a project already declares in its own config files. */
export type Project = {
  dependencies: Set<string>;
  layout: Layout;
};

const TSCONFIG_FILES = ["tsconfig.json", "tsconfig.app.json"];
const DEFAULT_ALIAS = "@/";
const LINTER_NAME = /eslint|oxlint/;
/** Packages the presets read that don't have a linter in their name. */
const OTHER_LINT_PACKAGES = new Set(["@effect/tsgo", "@shadcn/lint", "babel-plugin-react-compiler"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** What `read` makes of a config file, or undefined when it is missing. One that can't be read is ignored out loud. */
function readConfig<Config>(path: string, read: (path: string) => Config): Config | undefined {
  if (!existsSync(path)) return undefined;
  try {
    return read(path);
  } catch (error) {
    notify(`can't read ${path}, so its settings are ignored. ${String(error)}`);
    return undefined;
  }
}

function readJson(path: string): Record<string, unknown> {
  const parsed = readConfig(path, (file): unknown => JSON.parse(readFileSync(file).toString()));
  return isRecord(parsed) ? parsed : {};
}

function recordAt(object: Record<string, unknown>, key: string): Record<string, unknown> {
  const value = object[key];
  return isRecord(value) ? value : {};
}

function isWorkspaceRoot(folder: string): boolean {
  return existsSync(join(folder, "pnpm-workspace.yaml")) || "workspaces" in readJson(join(folder, "package.json"));
}

/** The monorepo folder `cwd` is a package of, or undefined outside a monorepo and in its root. */
export function findWorkspaceRoot(cwd: string): string | undefined {
  for (let folder = dirname(cwd); folder !== dirname(folder); folder = dirname(folder)) {
    if (isWorkspaceRoot(folder)) return folder;
  }
  return undefined;
}

function readDependencyNames(folder: string, fields: string[]): string[] {
  const pkg = readJson(join(folder, "package.json"));
  return fields.flatMap((field) => Object.keys(recordAt(pkg, field)));
}

/** A monorepo installs its linters once in the root, but frameworks there say nothing about this package. */
function readDependencies(cwd: string): Set<string> {
  const own = readDependencyNames(cwd, ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]);
  const workspaceRoot = findWorkspaceRoot(cwd);
  if (workspaceRoot === undefined) return new Set(own);
  const shared = readDependencyNames(workspaceRoot, ["dependencies", "devDependencies"]);
  return new Set([...own, ...shared.filter((name) => LINTER_NAME.test(name) || OTHER_LINT_PACKAGES.has(name))]);
}

/** A tsconfig with the options of the ones it extends, or undefined when it is missing or malformed. */
export function readTsconfig(path: string): TsConfigJsonResolved | undefined {
  return readConfig(path, (file) => parseTsconfig(file));
}

/** `paths` like `"@/*": ["./src/*"]` as `{ "@/": "src" }`. */
function readPaths(cwd: string, file: string): Aliases {
  const path = join(cwd, file);
  const config = readTsconfig(path);
  if (config === undefined) return {};
  const { paths = {} } = { ...config.compilerOptions };
  const prefixes = Object.keys(paths).filter((prefix) => prefix.endsWith("/*"));
  const match = createPathsMatcher({ path, config });
  // Stryker disable next-line ConditionalExpression: a config without a matcher has no prefixes, but its type doesn't say so.
  if (match === null) return {};
  return Object.fromEntries(
    prefixes.flatMap((prefix) => {
      const target = match(prefix)[0];
      if (target?.endsWith("/*") !== true) return [];
      const folder = normalizePath(relative(cwd, dirname(target)));
      return [[prefix.slice(0, -1), folder === "" ? "." : folder] as const];
    }),
  );
}

/** The aliases of the first tsconfig that has some. */
function readAliases(cwd: string): Aliases | undefined {
  return TSCONFIG_FILES.map((file) => readPaths(cwd, file)).find((aliases) => Object.keys(aliases).length > 0);
}

function readSourceRoot(cwd: string, aliases: Aliases | undefined): string {
  const aliased = aliases?.[DEFAULT_ALIAS];
  if (aliased !== undefined) return aliased;
  return existsSync(join(cwd, "src")) ? "src" : ".";
}

function resolveAlias(specifier: string, aliases: Aliases): string | undefined {
  const alias = findAlias(specifier, aliases);
  if (alias === undefined) return undefined;
  const [prefix, folder] = alias;
  return posix.join(folder, specifier.slice(prefix.length));
}

/** The shadcn `ui` folder from `components.json`, relative to the source root. */
function readVendored(cwd: string, sourceRoot: string, aliases: Aliases | undefined): string[] | undefined {
  const ui = recordAt(readJson(join(cwd, "components.json")), "aliases").ui;
  if (typeof ui !== "string") return undefined;
  const folder = resolveAlias(ui, aliases ?? { [DEFAULT_ALIAS]: sourceRoot });
  if (folder === undefined) return undefined;
  return [posix.relative(sourceRoot, folder)];
}

/** Reads `package.json`, `tsconfig.json` and `components.json` in `cwd`. Missing files leave the defaults. */
export function detectProject(cwd: string): Project {
  const aliases = readAliases(cwd);
  const sourceRoot = readSourceRoot(cwd, aliases);
  const vendored = readVendored(cwd, sourceRoot, aliases);
  const dependencies = readDependencies(cwd);
  const layout: Layout = {
    sourceRoot,
    ...(aliases && { aliases }),
    ...(vendored && { vendored }),
    ...(dependencies.has("next") && { framework: "next" }),
  };
  return { dependencies, layout };
}
