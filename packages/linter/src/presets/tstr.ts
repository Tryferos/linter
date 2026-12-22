import { notify } from "../utils/notices.ts";
import { detectProject, type Project } from "../utils/project.ts";
import { STYLE_PRESETS } from "./bug-rules.ts";
import type { ComponentsOptions } from "./components.ts";
import type { DesignSystemOptions } from "./design-system.ts";
import type { ExplicitBehaviorOptions } from "./explicit-behavior.ts";
import type { Layout } from "./layout.ts";
import type { MaintainingOptions } from "./maintaining.ts";
import type { MetaOptions } from "./meta.ts";
import type { ModularCodeOptions } from "./modular-code.ts";
import type { NamedValuesOptions } from "./named-values.ts";
import type { NamingOptions } from "./naming.ts";
import type { ReactEffectsOptions } from "./react-effects.ts";
import type { StructureOptions } from "./structure.ts";
import type { TestsOptions } from "./tests.ts";
import type { TypesOptions } from "./types.ts";

/**
 * Options per preset. `false` turns a preset off, `true` or its options turn it on. A `layout` passed to one preset
 * wins over the shared one.
 */
export type PresetOptions = {
  /** On by default in Bun. Otherwise on when the project depends on `oxlint-tsgolint` (oxlint) or `typescript-eslint` (ESLint). */
  strictTypes?: boolean;
  /** Always on. */
  types?: boolean | TypesOptions;
  /** Always on. */
  naming?: boolean | NamingOptions;
  /** Always on. */
  maintaining?: boolean | MaintainingOptions;
  /** Always on. */
  meta?: boolean | MetaOptions;
  /** On when the project depends on `react`, and in ESLint also on `typescript-eslint`. */
  components?: boolean | ComponentsOptions;
  /** Always on. */
  models?: boolean;
  /** Always on. */
  structure?: boolean | StructureOptions;
  /** On when the project depends on `tailwindcss`. Adds the shadcn rules when it also depends on `@shadcn/lint`. */
  designSystem?: boolean | DesignSystemOptions;
  /** Always on in Bun and oxlint. In ESLint, on when the project depends on `@eslint-react/eslint-plugin`. */
  explicitBehavior?: boolean | ExplicitBehaviorOptions;
  /** Always on in Bun and oxlint. In ESLint, on when the project depends on `eslint-plugin-unicorn`. */
  modernSyntax?: boolean;
  /** Always on. */
  modularCode?: boolean | ModularCodeOptions;
  /** Always on in Bun and oxlint. In ESLint, on when the project depends on `typescript-eslint`. */
  namedValues?: boolean | NamedValuesOptions;
  /** On when the project depends on `babel-plugin-react-compiler`. */
  reactCompiler?: boolean;
  /**
   * On when the project depends on `react` and `eslint-plugin-react-you-might-not-need-an-effect`, and in ESLint also on
   * `eslint-plugin-react-hooks`.
   */
  reactEffects?: boolean | ReactEffectsOptions;
  /** Always on. */
  tests?: boolean | TestsOptions;
};

export type PresetName = keyof PresetOptions;

export type TstrOptions = PresetOptions & {
  /**
   * Also turns on the rules about style: names, folder layout, literals, sizes and access points. Without it, only
   * rules that find bugs run, and all rules of the presets you turn on yourself.
   * @default false
   */
  style?: boolean;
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
  "reactEffects",
  "tests",
];

/** Presets whose rules are about style, so they are turned off in vendored files. */
export const VENDORED_PRESETS: PresetName[] = [
  "explicitBehavior",
  "strictTypes",
  "types",
  "naming",
  "maintaining",
  "meta",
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
    reactEffects: ["react", "eslint-plugin-react-you-might-not-need-an-effect"],
  },
  eslint: {
    strictTypes: ["typescript-eslint"],
    components: ["react", "typescript-eslint"],
    designSystem: ["tailwindcss"],
    explicitBehavior: ["@eslint-react/eslint-plugin"],
    modernSyntax: ["eslint-plugin-unicorn"],
    namedValues: ["typescript-eslint"],
    reactCompiler: ["babel-plugin-react-compiler"],
    reactEffects: ["react", "eslint-plugin-react-hooks", "eslint-plugin-react-you-might-not-need-an-effect"],
  },
};

/** Packages that only add rules. A project without the others, like `react`, has no use for the preset. */
const RULE_PACKAGE = /eslint|oxlint/;

/** Generated files of a dependency, never linted. */
const GENERATED_FILES: Record<string, string[]> = {
  next: ["next-env.d.ts"],
  convex: ["convex/_generated/**"],
  msw: ["**/mockServiceWorker.js"],
};

/** What the presets read from the project, besides their options. */
export type PresetContext = {
  layout: Layout;
  /** Whether `design-system` adds the `@shadcn/lint` rules, which it does when the project depends on it. */
  shadcn: boolean;
  /** Whether ESLint's `components` adds `only-export-components`, which it does when the project depends on its plugin. */
  reactRefresh: boolean;
};

/** A preset the project could use, but that is off because its rules aren't installed. */
export type SkippedPreset = {
  name: PresetName | "effect";
  /** Packages to install. */
  missing: string[];
};

export type ResolvedTstr = {
  project: Project;
  context: PresetContext;
  ignorePatterns: string[];
  /** Presets that are on, in extend order. */
  presets: PresetName[];
  skipped: SkippedPreset[];
  isOn: (name: PresetName) => boolean;
  /** Whether the preset runs with its style rules. */
  hasStyle: (name: PresetName) => boolean;
};

function findSkipped(linter: Linter, options: TstrOptions, dependencies: Set<string>): SkippedPreset[] {
  return PRESET_ORDER.filter((name) => options.style === true || !STYLE_PRESETS.has(name)).flatMap((name) => {
    const missing = (PRESET_DEPENDENCIES[linter][name] ?? []).filter((dependency) => !dependencies.has(dependency));
    const isUseful = missing.length > 0 && missing.every((dependency) => RULE_PACKAGE.test(dependency));
    return options[name] === undefined && isUseful ? [{ name, missing }] : [];
  });
}

/** Says which presets are off for lack of a package. */
export function reportSkipped(skipped: SkippedPreset[]): void {
  for (const { name, missing } of skipped) {
    notify(`\`${name}\` is off. Install ${missing.join(", ")}, or pass \`${name}: false\`.`);
  }
}

/** Says that the style rules are off, until the project decides. */
export function reportStyle({ style }: TstrOptions): void {
  if (style !== undefined) return;
  notify("only the rules that find bugs are on. Pass `style: true` for the ones on names, layout and literals too, or `style: false` to hide this.");
}

export function resolveTstr(linter: Linter, options: TstrOptions): ResolvedTstr {
  const project = detectProject(options.cwd ?? process.cwd());
  const hasAll = (packages: string[] = []) => packages.every((name) => project.dependencies.has(name));
  const hasStyle = (name: PresetName) => options.style === true || Boolean(options[name]);
  const isOn = (name: PresetName) => {
    const value = options[name];
    if (value !== undefined) return value !== false;
    return hasAll(PRESET_DEPENDENCIES[linter][name]) && (hasStyle(name) || !STYLE_PRESETS.has(name));
  };
  const generated = [...project.dependencies].flatMap((name) => GENERATED_FILES[name] ?? []);
  return {
    project,
    context: {
      layout: { ...project.layout, ...options.layout },
      shadcn: project.dependencies.has("@shadcn/lint"),
      reactRefresh: project.dependencies.has("eslint-plugin-react-refresh"),
    },
    ignorePatterns: [...generated, ...(options.ignorePatterns ?? [])],
    presets: PRESET_ORDER.filter(isOn),
    skipped: findSkipped(linter, options, project.dependencies),
    isOn,
    hasStyle,
  };
}

/** The options passed for a preset, or `undefined` when it was turned on with `true` or by default. */
export function presetOptions<Options extends object>(value: boolean | Options | undefined): Options | undefined {
  return typeof value === "object" ? value : undefined;
}
