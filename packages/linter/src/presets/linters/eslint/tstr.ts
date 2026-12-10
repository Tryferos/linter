import type { Linter } from "eslint";
import { TYPESCRIPT_FILES } from "../../strict-types.ts";
import {
  type PresetContext,
  type PresetName,
  type PresetOptions,
  presetOptions,
  resolveTstr,
  type TstrOptions,
  VENDORED_PRESETS,
} from "../../tstr.ts";
import { vendored } from "./vendored.ts";

export type { TstrOptions };

export type EslintTstrOptions = TstrOptions & {
  /** Your own configs, added after the presets so they win. */
  extends?: Linter.Config[];
};

type Builders = { [Name in PresetName]: (options: PresetOptions, context: PresetContext) => Promise<Linter.Config[]> };

/** Each preset is imported only when it is on, so its plugin only has to be installed then. */
const builders: Builders = {
  strictTypes: async () => (await import("./strict-types.ts")).strictTypes(),
  types: async (options) => (await import("./types.ts")).types(presetOptions(options.types)),
  naming: async (options) => (await import("./naming.ts")).naming(presetOptions(options.naming)),
  maintaining: async (options) => (await import("./maintaining.ts")).maintaining(presetOptions(options.maintaining)),
  meta: async (options) => (await import("./meta.ts")).meta(presetOptions(options.meta)),
  components: async (options, { layout, reactRefresh }) =>
    (await import("./components.ts")).components({ layout, reactRefresh, ...presetOptions(options.components) }),
  models: async () => (await import("./models.ts")).models(),
  structure: async (options, { layout }) =>
    (await import("./structure.ts")).structure({ layout, ...presetOptions(options.structure) }),
  designSystem: async (options, { layout, shadcn }) =>
    (await import("./design-system.ts")).designSystem({ layout, shadcn, ...presetOptions(options.designSystem) }),
  explicitBehavior: async (options) =>
    (await import("./explicit-behavior.ts")).explicitBehavior(presetOptions(options.explicitBehavior)),
  modernSyntax: async () => (await import("./modern-syntax.ts")).modernSyntax(),
  modularCode: async (options) => (await import("./modular-code.ts")).modularCode(presetOptions(options.modularCode)),
  namedValues: async (options) => (await import("./named-values.ts")).namedValues(presetOptions(options.namedValues)),
  reactCompiler: async () => (await import("./react-compiler.ts")).reactCompiler(),
  reactEffects: async (options) =>
    (await import("./react-effects.ts")).reactEffects(presetOptions(options.reactEffects)),
};

function build(name: PresetName, options: PresetOptions, context: PresetContext): Promise<Linter.Config[]> {
  return builders[name](options, context);
}

/** Presets that come with typescript-eslint, whose parser then reads TypeScript files. */
const TYPESCRIPT_PRESETS: PresetName[] = ["strictTypes", "components", "namedValues"];

async function typescriptParser(): Promise<Linter.Config[]> {
  const { default: tseslint } = await import("typescript-eslint");
  return [
    {
      name: "tstr/typescript",
      files: TYPESCRIPT_FILES,
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    },
  ];
}

/**
 * Every preset in one config array, set up from what the project declares: each preset whose plugins are in
 * `package.json`, React presets when it depends on React, and the layout from `tsconfig.json` paths and
 * `components.json`. Vendored files only keep the rules that catch bugs.
 *
 * Use it as the whole config: `export default await tstr()`.
 */
export async function tstr(options: EslintTstrOptions = {}): Promise<Linter.Config[]> {
  const resolved = resolveTstr("eslint", options);
  const presets = await Promise.all(resolved.presets.map((name) => build(name, options, resolved.context)));
  const relaxed = resolved.presets.flatMap((name, index) =>
    (VENDORED_PRESETS.includes(name) ? [presets[index] ?? []] : []));
  const parser = TYPESCRIPT_PRESETS.some(resolved.isOn) ? await typescriptParser() : [];
  const ignores = resolved.ignorePatterns.length > 0 ? [{ name: "tstr/ignores", ignores: resolved.ignorePatterns }] : [];
  return [
    ...ignores,
    { name: "tstr/linter-options", linterOptions: { reportUnusedDisableDirectives: "warn" } },
    ...parser,
    ...presets.flat(),
    ...vendored(resolved.context.layout, relaxed),
    ...(options.extends ?? []),
  ];
}

export default tstr;
