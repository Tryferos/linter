import type { JSONSchema4 } from "@typescript-eslint/utils/json-schema";
import { globToRegExp } from "./globs.ts";

export type Layer = {
  /** Name shown in messages. */
  name: string;
  /** Folders or files in the layer, relative to the source root. `*` matches one folder, and each match is a module. */
  paths: string[];
  /** Modules of an isolated layer can't import each other, and the rest of the code imports them only through their entries. */
  isolated?: boolean;
  /**
   * Files that other modules import an isolated module through, without extension.
   * @default ["index"]
   */
  entries?: string[];
  /** Names the entry of an isolated module may export, with `{Module}` for the module's folder in PascalCase. */
  entryExports?: string[];
};

export interface LayerMatch {
  layer: Layer;
  index: number;
  module: string;
  isEntry: boolean;
}

interface CompiledPath {
  index: number;
  segments: RegExp[];
}

export const DEFAULT_ENTRIES = ["index"];
const EXTENSION = /\.[cm]?[jt]sx?$/;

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
      paths: { type: "array", items: { type: "string", minLength: 1 }, minItems: 1 },
      isolated: { type: "boolean" },
      entries: { type: "array", items: { type: "string", minLength: 1 }, minItems: 1 },
      entryExports: { type: "array", items: { type: "string", minLength: 1 }, minItems: 1 },
    },
    required: ["name", "paths"],
    additionalProperties: false,
  },
};

function toSegments(path: string): string[] {
  return path.replace(EXTENSION, "").split("/").filter(Boolean);
}

export function compileLayers(layers: Layer[]): CompiledPath[] {
  return layers.flatMap((layer, index) =>
    layer.paths.map((path) => ({ index, segments: toSegments(path).map(globToRegExp) })),
  );
}

/** The most specific layer path that contains `path`, a path relative to the source root. */
export function matchLayer(path: string, layers: Layer[], compiled: CompiledPath[]): LayerMatch | null {
  const segments = toSegments(path);
  const matches = compiled.filter(
    (candidate) =>
      candidate.segments.length <= segments.length &&
      candidate.segments.every((pattern, position) => pattern.test(segments[position] ?? "")),
  );
  const best = matches.reduce<CompiledPath | null>(
    (current, candidate) => (current === null || candidate.segments.length > current.segments.length ? candidate : current),
    null,
  );
  const layer = best === null ? undefined : layers[best.index];
  if (best === null || layer === undefined) return null;
  const rest = segments.slice(best.segments.length);
  const entries = layer.entries ?? DEFAULT_ENTRIES;
  const isEntry = rest.length === 0 || (rest.length === 1 && entries.includes(rest[0] ?? ""));
  return { layer, index: best.index, module: segments.slice(0, best.segments.length).join("/"), isEntry };
}

export function toPascalCase(name: string): string {
  return name
    .split(/[-_.\s]+/)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join("");
}
