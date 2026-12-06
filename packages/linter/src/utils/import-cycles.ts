import { existsSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { type Aliases, getCandidates, listSourceFiles, MAX_GRAPH_AGE_MS, resolveTarget } from "./importers.ts";
import { normalizePath } from "./folders.ts";

/** Specifiers of static imports and re-exports that run code. Type-only ones and dynamic `import()` don't. */
const RUNTIME_IMPORT = /(?<=(?:^|[;\n])\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s*)?['"])[^'"]+/g;

interface ImportGraph {
  expiresAt: number;
  modules: Map<string, Module>;
}

interface Module {
  file: string;
  imports: Module[];
}

interface SourceTree {
  root: string;
  aliases: Aliases;
}

const graphs = new Map<string, ImportGraph>();

function findModule(target: string, modules: Map<string, Module>): Module | undefined {
  return getCandidates(target)
    .map((candidate) => modules.get(candidate))
    .find((found) => found !== undefined);
}

function collectModules({ root, aliases }: SourceTree): Map<string, Module> {
  const files = existsSync(root) ? listSourceFiles(root) : [];
  const modules = new Map<string, Module>(files.map((file) => [file, { file, imports: [] }]));
  for (const module of modules.values()) {
    for (const [specifier] of readFileSync(module.file, "utf8").matchAll(RUNTIME_IMPORT)) {
      const target = resolveTarget(specifier, module.file, aliases);
      const imported = target === null ? undefined : findModule(target, modules);
      if (imported !== undefined) module.imports.push(imported);
    }
  }
  return modules;
}

function getModules(tree: SourceTree): Map<string, Module> {
  const key = JSON.stringify(tree);
  const cached = graphs.get(key);
  if (cached !== undefined && cached.expiresAt > Date.now()) return cached.modules;
  const modules = collectModules(tree);
  graphs.set(key, { modules, expiresAt: Date.now() + MAX_GRAPH_AGE_MS });
  return modules;
}

/** Files on the shortest import path from `start` to `end`, both included, or null when there is none. */
function findPath(start: Module, end: string): string[] | null {
  const previous = new Map<Module, Module | null>([[start, null]]);
  for (const module of previous.keys()) {
    if (module.file === end) {
      const path: string[] = [];
      for (let step: Module | null | undefined = module; step; step = previous.get(step)) path.unshift(step.file);
      return path;
    }
    for (const next of module.imports) {
      if (!previous.has(next)) previous.set(next, module);
    }
  }
  return null;
}

interface CycleQuery {
  cwd: string;
  filename: string;
  sourceRoot: string;
  aliases: Aliases | undefined;
  specifier: string;
}

/**
 * The cycle an import of `specifier` in `filename` closes, from `filename` back to it, relative to the source root,
 * or null when there is none.
 */
export function findImportCycle({ cwd, filename, sourceRoot, aliases, specifier }: CycleQuery): string[] | null {
  const root = resolve(cwd, sourceRoot);
  const folders = Object.entries(aliases ?? { "@/": root }).map(([prefix, folder]) => [prefix, resolve(cwd, folder)]);
  const tree = { root, aliases: Object.fromEntries(folders) };
  const file = resolve(cwd, filename);
  const target = resolveTarget(specifier, file, tree.aliases);
  const imported = target === null ? undefined : findModule(target, getModules(tree));
  const path = imported === undefined ? null : findPath(imported, file);
  return path === null ? null : [file, ...path].map((step) => normalizePath(relative(root, step)));
}
