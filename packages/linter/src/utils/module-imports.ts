import { readFileSync, statSync } from "node:fs";
import { extname } from "node:path";
import { parseSync } from "oxc-parser";

export interface ModuleImport {
  specifier: string;
  /** Loads the module when the file loads. Type-only imports and dynamic `import()` don't. */
  isStatic: boolean;
}

interface CachedImports {
  version: string;
  imports: ModuleImport[];
}

const MDX_SPECIFIER = /(?<=^(?:import|export)\s[^'"]*['"])[^'"]+/gm;
const QUOTED = /^(?<quote>['"`])[^$]*\k<quote>$/s;
const cache = new Map<string, CachedImports>();

function isTypeOnly(entries: { isType: boolean }[]): boolean {
  return entries.length > 0 && entries.every(({ isType }) => isType);
}

/** Imports, re-exports and dynamic imports of a script, read from its syntax tree. */
export function parseImports(file: string, code: string): ModuleImport[] {
  if (extname(file) === ".mdx") {
    return [...code.matchAll(MDX_SPECIFIER)].map(([specifier]) => ({ specifier, isStatic: true }));
  }
  const { staticImports, staticExports, dynamicImports } = parseSync(file, code).module;
  const imports = staticImports.map(({ moduleRequest, entries }) => ({
    specifier: moduleRequest.value,
    isStatic: !isTypeOnly(entries),
  }));
  const reExports = staticExports.flatMap(({ entries }) => {
    const [specifier] = entries.map(({ moduleRequest }) => moduleRequest?.value);
    return specifier === undefined ? [] : [{ specifier, isStatic: !isTypeOnly(entries) }];
  });
  const lazy = dynamicImports.flatMap(({ moduleRequest }) => {
    const argument = code.slice(moduleRequest.start, moduleRequest.end);
    return QUOTED.test(argument) ? [{ specifier: argument.slice(1, -1), isStatic: false }] : [];
  });
  return [...imports, ...reExports, ...lazy];
}

/** Reads the imports of a file, and parses it again only when it changed. */
export function readImports(file: string): ModuleImport[] {
  const { mtimeMs, size } = statSync(file);
  const version = `${mtimeMs}:${size}`;
  const cached = cache.get(file);
  if (cached?.version === version) return cached.imports;
  const imports = parseImports(file, readFileSync(file, "utf8"));
  cache.set(file, { version, imports });
  return imports;
}
