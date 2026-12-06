import { posix } from "node:path";
import type { JSONSchema4 } from "@typescript-eslint/utils/json-schema";
import { globToRegExp } from "./globs.ts";

export type ImportPolicy = "any" | "entry" | "none";

export type Submodules = {
  /**
   * Paths inside a module, relative to it, that are modules of their own, like `{name}.*` or `modules/*`. `{name}` is
   * the containing module's folder. They apply again inside each submodule.
   */
  paths: string[];
  /**
   * Imports from the modules a module is inside.
   * @default "any"
   */
  ancestor?: ImportPolicy;
  /**
   * Imports from the modules inside a module.
   * @default "entry"
   */
  descendant?: ImportPolicy;
  /**
   * Imports between modules on different branches of the same module.
   * @default "entry"
   */
  sibling?: ImportPolicy;
};

export type Layer = {
  /** Name shown in messages. */
  name: string;
  /** Folders or files in the layer, relative to the source root. `*` matches one folder, and each match is a module. */
  paths: string[];
  /** Modules of an isolated layer can't import each other, and the rest of the code imports them only through their entries. */
  isolated?: boolean;
  /**
   * Files that other modules import an isolated module through, without extension. Globs like `actions/**` make a
   * whole folder public.
   * @default ["index"]
   */
  entries?: string[];
  /** Names the entry of an isolated module may export, with `{Module}` for the module's folder in PascalCase. */
  entryExports?: string[];
  /** Report files of a module, or of a submodule, that has no entry file. */
  requireEntry?: boolean;
  /** Modules nested inside each module of the layer, and how they import each other. */
  submodules?: Submodules;
};

export interface LayerMatch {
  layer: Layer;
  index: number;
  module: string;
  /** The module, then each submodule the path is inside. */
  modules: string[];
  /** Whether the path is the entry of the innermost module. */
  isEntry: boolean;
}

interface CompiledPath {
  layer: Layer;
  index: number;
  depth: number;
  pattern: RegExp;
}

export const DEFAULT_ENTRIES = ["index"];
export const SCRIPT_EXTENSION = /\.[cm]?[jt]sx?$/;
const textsSchema: JSONSchema4 = { type: "array", items: { type: "string", minLength: 1 }, minItems: 1 };
const policySchema: JSONSchema4 = { type: "string", enum: ["any", "entry", "none"] };

export const DEFAULT_LAYERS: Layer[] = [
  { name: "shared", paths: ["data", "hooks", "lib", "models", "types", "utils"] },
  { name: "ui", paths: ["components/ui"] },
  { name: "components", paths: ["components"] },
  { name: "features", paths: ["features/*"], isolated: true },
  { name: "app", paths: ["app", "pages"] },
];

export const layersSchema: JSONSchema4 = {
  type: "array",
  items: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 1 },
      paths: textsSchema,
      isolated: { type: "boolean" },
      entries: textsSchema,
      entryExports: textsSchema,
      requireEntry: { type: "boolean" },
      submodules: {
        type: "object",
        properties: { paths: textsSchema, ancestor: policySchema, descendant: policySchema, sibling: policySchema },
        required: ["paths"],
        additionalProperties: false,
      },
    },
    required: ["name", "paths"],
    additionalProperties: false,
  },
};

function toSegments(path: string): string[] {
  return path.replace(SCRIPT_EXTENSION, "").split("/").filter(Boolean);
}

export function compileLayers(layers: Layer[]): CompiledPath[] {
  return layers.flatMap((layer, index) =>
    layer.paths.map((path) => {
      const segments = toSegments(path);
      return { layer, index, depth: segments.length, pattern: globToRegExp(segments.join("/")) };
    }),
  );
}

/** The most specific layer path that contains `path`, a path relative to the source root. */
export function matchLayer(path: string, compiled: CompiledPath[]): LayerMatch | null {
  const segments = toSegments(path);
  const matches = compiled.filter(({ depth, pattern }) => pattern.test(segments.slice(0, depth).join("/")));
  const best = matches.reduce<CompiledPath | null>(
    (current, candidate) => (current === null || candidate.depth > current.depth ? candidate : current),
    null,
  );
  if (best === null) return null;
  const { layer, index, depth } = best;
  const module = segments.slice(0, depth).join("/");
  const { modules, rest } = nestModules(module, segments.slice(depth), layer.submodules);
  const isEntry = rest === "" || (layer.entries ?? DEFAULT_ENTRIES).some((entry) => globToRegExp(entry).test(rest));
  return { layer, index, module, modules, isEntry };
}

/** How many of the segments after `module` name a submodule of it, or 0. */
function getSubmoduleDepth(module: string, rest: string[], submodules: Submodules | undefined): number {
  if (rest.length === 0 || submodules === undefined) return 0;
  const name = posix.basename(module);
  for (const submodulePath of submodules.paths) {
    const segments = toSegments(submodulePath.replaceAll("{name}", name));
    if (globToRegExp(segments.join("/")).test(rest.slice(0, segments.length).join("/"))) return segments.length;
  }
  return 0;
}

/** The module and the submodules `rest`, the segments after it, is inside, with what is left of it. */
function nestModules(module: string, rest: string[], submodules: Submodules | undefined): { modules: string[]; rest: string } {
  const depth = getSubmoduleDepth(module, rest, submodules);
  if (depth === 0) return { modules: [module], rest: rest.join("/") };
  const inner = nestModules([module, ...rest.slice(0, depth)].join("/"), rest.slice(depth), submodules);
  return { modules: [module, ...inner.modules], rest: inner.rest };
}

export function toPascalCase(name: string): string {
  return name
    .split(/[-_.\s]/)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join("");
}
