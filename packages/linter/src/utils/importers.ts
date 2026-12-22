import { existsSync, readdirSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { readImports } from "./module-imports.ts";
import { isTestFile } from "./source-files.ts";

export interface Aliases {
  [prefix: string]: string;
}

interface SourceTree {
  sourceRoot: string;
  aliases: Aliases;
}

interface ImportGraph {
  expiresAt: number;
  importersByFile: Map<string, Set<string>>;
}

export const aliasesSchema = { type: "object", additionalProperties: { type: "string" } } as const;

const SCRIPT_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];
const SOURCE_EXTENSIONS = new Set([...SCRIPT_EXTENSIONS, ".mdx"]);
const RESOLVABLE_SUFFIXES = ["", ...SCRIPT_EXTENSIONS, ...SCRIPT_EXTENSIONS.map((extension) => `/index${extension}`)];
const JS_EXTENSION = /\.[cm]?jsx?$/;
/** Build output next to the code when the source root is the project root. */
const OUTPUT_FOLDERS = new Set(["dist", "build", "out", "coverage"]);
/** Editors keep the linter process alive, so the graph is rebuilt once it is this old. */
export const MAX_GRAPH_AGE_MS = 5000;

const graphs = new Map<string, ImportGraph>();

function listFilesIn(folder: string, isSkipped: (name: string) => boolean): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return isSkipped(entry.name) ? [] : listFilesIn(path, isNotSource);
    return SOURCE_EXTENSIONS.has(extname(entry.name)) && !isTestFile(entry.name) ? [path] : [];
  });
}

/** Folders like `.next`, or `.claude` with its worktrees, hold copies of the code. */
function isNotSource(name: string): boolean {
  return name === "node_modules" || name.startsWith(".");
}

export function listSourceFiles(root: string): string[] {
  const isProjectRoot = existsSync(join(root, "package.json"));
  return listFilesIn(root, (name) => isNotSource(name) || (isProjectRoot && OUTPUT_FOLDERS.has(name)));
}

/** The aliases with their folders as absolute paths. */
export function resolveAliases(cwd: string, aliases: Aliases): Aliases {
  return Object.fromEntries(Object.entries(aliases).map(([prefix, folder]): [string, string] => [prefix, resolve(cwd, folder)]));
}

/** The longest prefix `specifier` starts with, as TypeScript picks between overlapping `paths`. */
export function findAlias(specifier: string, aliases: Aliases): [prefix: string, folder: string] | undefined {
  const [longest] = Object.entries(aliases)
    .filter(([prefix]) => specifier.startsWith(prefix))
    .toSorted(([left], [right]) => right.length - left.length);
  return longest;
}

export function resolveTarget(specifier: string, importer: string, aliases: Aliases): string | null {
  if (specifier.startsWith(".")) return resolve(dirname(importer), specifier);
  const alias = findAlias(specifier, aliases);
  if (alias === undefined) return null;
  const [prefix, folder] = alias;
  return join(folder, specifier.slice(prefix.length));
}

export function getCandidates(target: string): string[] {
  const targets = new Set([target, target.replace(JS_EXTENSION, "")]);
  return [...targets].flatMap((path) => RESOLVABLE_SUFFIXES.map((suffix) => `${path}${suffix}`));
}

function collectImporters({ sourceRoot, aliases }: SourceTree): Map<string, Set<string>> {
  const files = existsSync(sourceRoot) ? listSourceFiles(sourceRoot) : [];
  const importersByFile = new Map(files.map((file) => [file, new Set<string>()]));
  for (const [importer, ownImporters] of importersByFile) {
    for (const { specifier } of readImports(importer)) {
      const target = resolveTarget(specifier, importer, aliases);
      if (target === null) continue;
      const importers = getCandidates(target)
        .map((candidate) => importersByFile.get(candidate))
        .find((found) => found !== undefined);
      if (importers !== ownImporters) importers?.add(importer);
    }
  }
  return importersByFile;
}

function getImportGraph(tree: SourceTree): ImportGraph {
  const key = JSON.stringify(tree);
  const cached = graphs.get(key);
  if (cached !== undefined && cached.expiresAt > Date.now()) return cached;
  const importersByFile = collectImporters(tree);
  const graph = { importersByFile, expiresAt: Date.now() + MAX_GRAPH_AGE_MS };
  graphs.set(key, graph);
  return graph;
}

interface ImportersQuery {
  cwd: string;
  filename: string;
  sourceRoot: string;
  aliases: Aliases | undefined;
}

/** Files in the source root that import `filename`, or null when the file isn't on disk there. */
export function getImporters({ cwd, filename, sourceRoot, aliases }: ImportersQuery): string[] | null {
  const root = resolve(cwd, sourceRoot);
  const graph = getImportGraph({ sourceRoot: root, aliases: resolveAliases(cwd, aliases ?? { "@/": root }) });
  const importers = graph.importersByFile.get(resolve(cwd, filename));
  return importers === undefined ? null : [...importers];
}
