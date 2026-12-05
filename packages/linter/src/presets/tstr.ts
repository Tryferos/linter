import { detectProject, type Project } from "../utils/project.ts";
import type { ComponentsOptions } from "./components.ts";
import type { DesignSystemOptions } from "./design-system.ts";
import type { ExplicitBehaviorOptions } from "./explicit-behavior.ts";
import type { Layout } from "./layout.ts";
import type { MaintainingOptions } from "./maintaining.ts";
import type { MetaOptions } from "./meta.ts";
import type { ModularCodeOptions } from "./modular-code.ts";
import type { NamedValuesOptions } from "./named-values.ts";
import type { StructureOptions } from "./structure.ts";
import type { TypesOptions } from "./types.ts";

/**
 * Options per preset. `false` turns a preset off, `true` or its options turn it on. A `layout` passed to one preset
 * wins over the shared one.
 */
export type PresetOptions = {
  strictTypes?: boolean;
  types?: boolean | TypesOptions;
  naming?: boolean;
  maintaining?: boolean | MaintainingOptions;
  meta?: boolean | MetaOptions;
  components?: boolean | ComponentsOptions;
  models?: boolean;
  structure?: boolean | StructureOptions;
  designSystem?: boolean | DesignSystemOptions;
  explicitBehavior?: boolean | ExplicitBehaviorOptions;
  modernSyntax?: boolean;
  modularCode?: boolean | ModularCodeOptions;
  namedValues?: boolean | NamedValuesOptions;
  reactCompiler?: boolean;
};

export type PresetName = keyof PresetOptions;

export type TstrOptions = PresetOptions & {
  /**
   * Folder to read `package.json`, `tsconfig.json` and `components.json` from.
   * @default process.cwd()
   */
  cwd?: string;
  /** Overrides the layout read from `tsconfig.json` paths and `components.json`. */
  layout?: Layout;
  /** Files not to lint, added to the generated files of detected frameworks. */
  ignorePatterns?: string[];
};

export type Linter = "oxlint" | "eslint";

/** Extended in this order, so later presets win where two set the same rule. */
export const PRESET_ORDER: PresetName[] = [
  "strictTypes",
  "types",
  "naming",
  "maintaining",
  "meta",
  "components",
  "models",
  "structure",
  "designSystem",
  "explicitBehavior",
  "modernSyntax",
  "modularCode",
  "namedValues",
  "reactCompiler",
];

/** Presets whose rules are about style, so they are turned off in vendored files. */
export const VENDORED_PRESETS: PresetName[] = [
  "strictTypes",
  "types",
  "naming",
  "maintaining",
  "designSystem",
  "modernSyntax",
  "modularCode",
  "namedValues",
  "reactCompiler",
];

/** Packages a preset needs. Unless turned on by hand, a preset is on only when the project depends on all of them. */
const PRESET_DEPENDENCIES: Record<Linter, Partial<Record<PresetName, string[]>>> = {
  oxlint: {
    strictTypes: ["oxlint-tsgolint"],
    components: ["react"],
    designSystem: ["tailwindcss"],
    reactCompiler: ["babel-plugin-react-compiler"],
  },
  eslint: {
    strictTypes: ["typescript-eslint"],
    components: ["react", "typescript-eslint"],
    designSystem: ["tailwindcss"],
    explicitBehavior: ["@eslint-react/eslint-plugin"],
    modernSyntax: ["eslint-plugin-unicorn"],
    modularCode: ["eslint-plugin-sonarjs"],
    namedValues: ["typescript-eslint"],
    reactCompiler: ["babel-plugin-react-compiler"],
  },
};

/** Generated files of a dependency, never linted. */
const GENERATED_FILES: Record<string, string[]> = {
  next: ["next-env.d.ts"],
  convex: ["convex/_generated/**"],
};

/** What the presets read from the project, besides their options. */
export type PresetContext = {
  layout: Layout;
  /** Whether `design-system` adds the `@shadcn/lint` rules, which it does when the project depends on it. */
  shadcn: boolean;
};

export type ResolvedTstr = {
  project: Project;
  context: PresetContext;
  ignorePatterns: string[];
  /** Presets that are on, in extend order. */
  presets: PresetName[];
  isOn: (name: PresetName) => boolean;
};

export function resolveTstr(linter: Linter, options: TstrOptions): ResolvedTstr {
  const project = detectProject(options.cwd ?? process.cwd());
  const hasAll = (packages: string[] = []) => packages.every((name) => project.dependencies.has(name));
  const isOn = (name: PresetName) => {
    const value = options[name];
    if (value === undefined) return hasAll(PRESET_DEPENDENCIES[linter][name]);
    return value !== false;
  };
  const generated = [...project.dependencies].flatMap((name) => GENERATED_FILES[name] ?? []);
  return {
    project,
    context: { layout: { ...project.layout, ...options.layout }, shadcn: project.dependencies.has("@shadcn/lint") },
    ignorePatterns: [...generated, ...(options.ignorePatterns ?? [])],
    presets: PRESET_ORDER.filter(isOn),
    isOn,
  };
}

/** The options passed for a preset, or `undefined` when it was turned on with `true` or by default. */
export function presetOptions<Options extends object>(value: boolean | Options | undefined): Options | undefined {
  return typeof value === "object" ? value : undefined;
}
