import { createRequire } from "node:module";
import { join } from "node:path";
import type { OxlintConfig } from "oxlint";
import type { Layout } from "../../layout.ts";
import {
  type PresetContext,
  type PresetName,
  type PresetOptions,
  presetOptions,
  resolveTstr,
  type TstrOptions,
  VENDORED_PRESETS,
} from "../../tstr.ts";
import { components } from "./components.ts";
import { designSystem } from "./design-system.ts";
import { explicitBehavior } from "./explicit-behavior.ts";
import { maintaining } from "./maintaining.ts";
import { meta } from "./meta.ts";
import { models } from "./models.ts";
import { modernSyntax } from "./modern-syntax.ts";
import { modularCode } from "./modular-code.ts";
import { namedValues } from "./named-values.ts";
import { naming } from "./naming.ts";
import { reactCompiler } from "./react-compiler.ts";
import { reactEffects } from "./react-effects.ts";
import { strictTypes } from "./strict-types.ts";
import { structure } from "./structure.ts";
import { types } from "./types.ts";
import { vendored } from "./vendored.ts";

export type { TstrOptions };

export type OxlintTstrOptions = TstrOptions & {
  /** Added to the default categories: `correctness` and `suspicious` as errors. */
  categories?: OxlintConfig["categories"];
  /**
   * Effect's `strict` preset from `@effect/tsgo`, type-aware. On when the project depends on `effect` and
   * `@effect/tsgo` is installed. Its rules run only after `effect-tsgo patch --oxlint`.
   */
  effect?: boolean;
  /** Your own configs, extended after the presets so they win. */
  extends?: OxlintConfig[];
};

type Plugin = NonNullable<OxlintConfig["plugins"]>[number];

const REACT_PLUGINS: Plugin[] = ["react", "jsx-a11y"];
const NEXT_PLUGINS: Plugin[] = ["nextjs"];

type Builders = { [Name in PresetName]: (options: PresetOptions, context: PresetContext) => OxlintConfig };

const builders: Builders = {
  strictTypes: () => strictTypes(),
  types: (options) => types(presetOptions(options.types)),
  naming: (options) => naming(presetOptions(options.naming)),
  maintaining: (options) => maintaining(presetOptions(options.maintaining)),
  meta: (options) => meta(presetOptions(options.meta)),
  components: (options, { layout }) => components({ layout, ...presetOptions(options.components) }),
  models: () => models(),
  structure: (options, { layout }) => structure({ layout, ...presetOptions(options.structure) }),
  designSystem: (options, { layout, shadcn }) =>
    designSystem({ layout, shadcn, ...presetOptions(options.designSystem) }),
  explicitBehavior: (options) => explicitBehavior(presetOptions(options.explicitBehavior)),
  modernSyntax: () => modernSyntax(),
  modularCode: (options) => modularCode(presetOptions(options.modularCode)),
  namedValues: (options) => namedValues(presetOptions(options.namedValues)),
  reactCompiler: () => reactCompiler(),
  reactEffects: (options) => reactEffects(presetOptions(options.reactEffects)),
};

/** Rules from oxlint's categories that flag patterns shadcn-style components use on purpose. */
const VENDORED_CATEGORY_RULES = [
  "no-shadow",
  "no-underscore-dangle",
  "typescript/consistent-return",
  "react/no-unstable-nested-components",
  "react/set-state-in-effect",
  "jsx-a11y/anchor-has-content",
  "jsx-a11y/click-events-have-key-events",
  "jsx-a11y/no-noninteractive-element-interactions",
  "jsx-a11y/no-noninteractive-tabindex",
  "jsx-a11y/prefer-tag-over-role",
];

const EFFECT_PRESET = "@effect/tsgo/oxlint-presets/strict.json";

function effectPreset(cwd: string): OxlintConfig | undefined {
  try {
    return createRequire(join(cwd, "package.json"))(EFFECT_PRESET) as OxlintConfig;
  } catch {
    return undefined;
  }
}

function build(name: PresetName, options: PresetOptions, context: PresetContext): OxlintConfig {
  return builders[name](options, context);
}

function pluginOf(rule: string): string | undefined {
  return rule.includes("/") ? rule.slice(0, rule.indexOf("/")) : undefined;
}

function vendoredConfig(presets: OxlintConfig[], layout: Layout, plugins: Plugin[]): OxlintConfig {
  const config = vendored(layout, presets);
  const categoryRules = VENDORED_CATEGORY_RULES.filter((rule) => {
    const plugin = pluginOf(rule);
    return plugin === undefined || plugins.some((enabled) => enabled === plugin);
  });
  const overrides = (config.overrides ?? []).map((override) => ({
    ...override,
    rules: { ...override.rules, ...Object.fromEntries(categoryRules.map((rule) => [rule, "off" as const])) },
  }));
  return { ...config, overrides };
}

/**
 * Every preset in one root config, set up from what the project declares: React presets when it depends on React,
 * `design-system` with Tailwind and its shadcn rules with `@shadcn/lint`, `strict-types` with `oxlint-tsgolint`, and
 * the layout from `tsconfig.json` paths and `components.json`. Vendored files only keep the rules that catch bugs.
 *
 * Use it as the whole config: `export default defineConfig(tstr())`.
 */
export function tstr(options: OxlintTstrOptions = {}): OxlintConfig {
  const resolved = resolveTstr("oxlint", options);
  const { dependencies } = resolved.project;
  const react = dependencies.has("react");
  const plugins: Plugin[] = [
    "typescript",
    "import",
    "unicorn",
    ...(react ? REACT_PLUGINS : []),
    ...(dependencies.has("next") ? NEXT_PLUGINS : []),
  ];
  const presets = resolved.presets.map((name) => build(name, options, resolved.context));
  const effect = (options.effect ?? dependencies.has("effect")) ? effectPreset(options.cwd ?? process.cwd()) : undefined;
  const relaxed = resolved.presets
    .filter((name) => VENDORED_PRESETS.includes(name))
    .map((name) => build(name, options, resolved.context));
  return {
    plugins,
    categories: { correctness: "error", suspicious: "error", ...options.categories },
    env: { browser: true, node: true },
    options: { reportUnusedDisableDirectives: "error", ...(resolved.isOn("strictTypes") || effect ? { typeAware: true } : {}) },
    ignorePatterns: resolved.ignorePatterns,
    extends: [...presets, ...(effect ? [effect] : []), vendoredConfig(relaxed, resolved.context.layout, plugins), ...(options.extends ?? [])],
  };
}

export default tstr;
