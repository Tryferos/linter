import { existsSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import type { Layout } from "../presets/layout.ts";
import type { Aliases } from "./importers.ts";

/** What a project already declares in its own config files. */
export type Project = {
  dependencies: Set<string>;
  layout: Layout;
};

const TSCONFIG_FILES = ["tsconfig.json", "tsconfig.app.json"];
const DEFAULT_ALIAS = "@/";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Drops comments and trailing commas, which `tsconfig.json` allows, and leaves strings untouched. */
function stripJsonc(text: string): string {
  return text.replaceAll(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\/|,(?=\s*[}\]])/g, (match, string) =>
    typeof string === "string" ? string : "",
  );
}

function readJson(path: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(stripJsonc(readFileSync(path, "utf8")));
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function recordAt(object: Record<string, unknown>, key: string): Record<string, unknown> {
  const value = object[key];
  return isRecord(value) ? value : {};
}

function readDependencies(cwd: string): Set<string> {
  const pkg = readJson(join(cwd, "package.json"));
  return new Set([...Object.keys(recordAt(pkg, "dependencies")), ...Object.keys(recordAt(pkg, "devDependencies"))]);
}

/** `paths` like `"@/*": ["./src/*"]` as `{ "@/": "src" }`, from the first tsconfig that has them. */
function readAliases(cwd: string): Aliases | undefined {
  for (const file of TSCONFIG_FILES) {
    const options = recordAt(readJson(join(cwd, file)), "compilerOptions");
    const paths = recordAt(options, "paths");
    const baseUrl = typeof options["baseUrl"] === "string" ? options["baseUrl"] : "";
    const aliases = Object.entries(paths).flatMap(([prefix, targets]) => {
      const target: unknown = Array.isArray(targets) ? targets[0] : undefined;
      if (!prefix.endsWith("/*") || typeof target !== "string" || !target.endsWith("*")) return [];
      return [[prefix.slice(0, -1), posix.dirname(posix.join(baseUrl, target))] as const];
    });
    if (aliases.length > 0) return Object.fromEntries(aliases);
  }
  return undefined;
}

function readSourceRoot(cwd: string, aliases: Aliases | undefined): string {
  const aliased = aliases?.[DEFAULT_ALIAS];
  if (aliased !== undefined) return aliased;
  return existsSync(join(cwd, "src")) ? "src" : ".";
}

function resolveAlias(specifier: string, aliases: Aliases): string | undefined {
  const alias = Object.entries(aliases).find(([prefix]) => specifier.startsWith(prefix));
  if (alias === undefined) return undefined;
  const [prefix, folder] = alias;
  return posix.join(folder, specifier.slice(prefix.length));
}

/** The shadcn `ui` folder from `components.json`, relative to the source root. */
function readVendored(cwd: string, sourceRoot: string, aliases: Aliases | undefined): string[] | undefined {
  const ui = recordAt(readJson(join(cwd, "components.json")), "aliases")["ui"];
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
  const framework = dependencies.has("next") ? "next" : undefined;
  const layout: Layout = {
    sourceRoot,
    ...(aliases && { aliases }),
    ...(vendored && { vendored }),
    ...(framework && { framework }),
  };
  return { dependencies, layout };
}
