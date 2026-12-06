import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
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

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mdx"]);
const RESOLVABLE_SUFFIXES = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js", "/index.jsx"];
const MODULE_SPECIFIER = /(?<=(?:from|import)\s*\(?\s*['"])[^'"]+/g;
const JS_EXTENSION = /\.jsx?$/;
/** Editors keep the linter process alive, so the graph is rebuilt once it is this old. */
export const MAX_GRAPH_AGE_MS = 5000;

const graphs = new Map<string, ImportGraph>();

export function listSourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : listSourceFiles(path);
    return SOURCE_EXTENSIONS.has(extname(entry.name)) && !isTestFile(entry.name) ? [path] : [];
  });
}

export function resolveTarget(specifier: string, importer: string, aliases: Aliases): string | null {
  if (specifier.startsWith(".")) return resolve(dirname(importer), specifier);
  const alias = Object.entries(aliases).find(([prefix]) => specifier.startsWith(prefix));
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
    for (const [specifier] of readFileSync(importer, "utf8").matchAll(MODULE_SPECIFIER)) {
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
  const folders = Object.entries(aliases ?? { "@/": root }).map(([prefix, folder]) => [prefix, resolve(cwd, folder)]);
  const graph = getImportGraph({ sourceRoot: root, aliases: Object.fromEntries(folders) });
  const importers = graph.importersByFile.get(resolve(cwd, filename));
  return importers === undefined ? null : [...importers];
}
