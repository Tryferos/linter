import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type { OxlintConfig } from "oxlint";
import { withoutStyle } from "../../bug-rules.ts";
import type { Layout } from "../../layout.ts";
import {
  type PresetContext,
  type PresetName,
  type PresetOptions,
  presetOptions,
  reportSkipped,
  reportStyle,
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
import { structure } from "./structure.ts";
import { tests } from "./tests.ts";
import { types } from "./types.ts";
import { vendored } from "./vendored.ts";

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

const builders: Omit<Builders, "strictTypes"> = {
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
  tests: (options) => tests(presetOptions(options.tests)),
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

const EFFECT_PACKAGE = "@effect/tsgo";
const EFFECT_PRESET = `${EFFECT_PACKAGE}/oxlint-presets/strict.json`;

function isOxlintConfig(value: unknown): value is OxlintConfig {
  return typeof value === "object" && value !== null;
}

function effectPreset(cwd: string): OxlintConfig[] {
  const projectRequire = createRequire(join(cwd, "package.json"));
  const folders = projectRequire.resolve.paths(EFFECT_PRESET) ?? [];
  if (!folders.some((folder) => existsSync(join(folder, EFFECT_PRESET)))) {
    reportSkipped([{ name: "effect", missing: [EFFECT_PACKAGE] }]);
    return [];
  }
  const preset: unknown = projectRequire(EFFECT_PRESET);
  return isOxlintConfig(preset) ? [preset] : [];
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

export function buildConfig(options: OxlintTstrOptions, strict: () => OxlintConfig): OxlintConfig {
  const resolved = resolveTstr("oxlint", options);
  reportSkipped(resolved.skipped);
  reportStyle(options);
  const presetsByName: Builders = { ...builders, strictTypes: strict };
  const build = (name: PresetName) => {
    const preset = presetsByName[name](options, resolved.context);
    return resolved.hasStyle(name) ? preset : withoutStyle(name, preset);
  };
  const { dependencies } = resolved.project;
  const react = dependencies.has("react");
  const plugins: Plugin[] = [
    "typescript",
    "import",
    "unicorn",
    ...(react ? REACT_PLUGINS : []),
    ...(dependencies.has("next") ? NEXT_PLUGINS : []),
  ];
  const presets = resolved.presets.map(build);
  const effect = (options.effect ?? dependencies.has("effect")) ? effectPreset(options.cwd ?? process.cwd()) : [];
  const relaxed = resolved.presets
    .filter((name) => VENDORED_PRESETS.includes(name))
    .map(build);
  return {
    plugins,
    categories: { correctness: "error", suspicious: "error", ...options.categories },
    env: { browser: true, node: true },
    options: { reportUnusedDisableDirectives: "error", ...(resolved.isOn("strictTypes") || effect.length > 0 ? { typeAware: true } : {}) },
    ignorePatterns: resolved.ignorePatterns,
    extends: [...presets, ...effect, vendoredConfig(relaxed, resolved.context.layout, plugins), ...(options.extends ?? [])],
  };
}
