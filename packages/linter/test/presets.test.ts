import { plugin as shadcn } from "@shadcn/lint";
import { describe, expect, it } from "vitest";
import { plugin as tstr } from "../src/index.ts";
import { rules } from "../src/rules/index.ts";
import { components as eslintComponents } from "../src/presets/linters/eslint/components.ts";
import { explicitBehavior as eslintExplicitBehavior } from "../src/presets/linters/eslint/explicit-behavior.ts";
import { namedValues as eslintNamedValues } from "../src/presets/linters/eslint/named-values.ts";
import { designSystem as eslintDesignSystem } from "../src/presets/linters/eslint/design-system.ts";
import { maintaining as eslintMaintaining } from "../src/presets/linters/eslint/maintaining.ts";
import { modernSyntax as eslintModernSyntax } from "../src/presets/linters/eslint/modern-syntax.ts";
import { modularCode as eslintModularCode } from "../src/presets/linters/eslint/modular-code.ts";
import { reactEffects as eslintReactEffects } from "../src/presets/linters/eslint/react-effects.ts";
import { meta as eslintMeta } from "../src/presets/linters/eslint/meta.ts";
import { models as eslintModels } from "../src/presets/linters/eslint/models.ts";
import { naming as eslintNaming } from "../src/presets/linters/eslint/naming.ts";
import { structure as eslintStructure } from "../src/presets/linters/eslint/structure.ts";
import { tests as eslintTests } from "../src/presets/linters/eslint/tests.ts";
import { types as eslintTypes } from "../src/presets/linters/eslint/types.ts";
import { components as oxlintComponents } from "../src/presets/linters/oxlint/components.ts";
import { explicitBehavior as oxlintExplicitBehavior } from "../src/presets/linters/oxlint/explicit-behavior.ts";
import { namedValues as oxlintNamedValues } from "../src/presets/linters/oxlint/named-values.ts";
import { designSystem as oxlintDesignSystem } from "../src/presets/linters/oxlint/design-system.ts";
import { maintaining as oxlintMaintaining } from "../src/presets/linters/oxlint/maintaining.ts";
import { modernSyntax as oxlintModernSyntax } from "../src/presets/linters/oxlint/modern-syntax.ts";
import { modularCode as oxlintModularCode } from "../src/presets/linters/oxlint/modular-code.ts";
import { reactEffects as oxlintReactEffects } from "../src/presets/linters/oxlint/react-effects.ts";
import { meta as oxlintMeta } from "../src/presets/linters/oxlint/meta.ts";
import { models as oxlintModels } from "../src/presets/linters/oxlint/models.ts";
import { naming as oxlintNaming } from "../src/presets/linters/oxlint/naming.ts";
import { structure as oxlintStructure } from "../src/presets/linters/oxlint/structure.ts";
import { tests as oxlintTests } from "../src/presets/linters/oxlint/tests.ts";
import { types as oxlintTypes } from "../src/presets/linters/oxlint/types.ts";
import { strictTypes as eslintStrictTypes } from "../src/presets/linters/eslint/strict-types.ts";
import { strictTypes as oxlintStrictTypes } from "../src/presets/linters/oxlint/strict-types.ts";
import { vendored as eslintVendored } from "../src/presets/linters/eslint/vendored.ts";
import { vendored as oxlintVendored } from "../src/presets/linters/oxlint/vendored.ts";
import { defineLayout } from "../src/presets/layout.ts";

const SHADCN_PREFIX = "shadcn/";
const TSTR_PREFIX = "tstr/";

const oxlintPresets = {
  types: oxlintTypes(),
  naming: oxlintNaming(),
  maintaining: oxlintMaintaining(),
  meta: oxlintMeta(),
  components: oxlintComponents(),
  models: oxlintModels(),
  structure: oxlintStructure(),
  "design-system": oxlintDesignSystem(),
  "explicit-behavior": oxlintExplicitBehavior(),
  "named-values": oxlintNamedValues(),
  "modern-syntax": oxlintModernSyntax(),
  "modular-code": oxlintModularCode(),
  "react-effects": oxlintReactEffects(),
  tests: oxlintTests(),
};

const eslintPresets = {
  types: eslintTypes(),
  naming: eslintNaming(),
  maintaining: eslintMaintaining(),
  meta: eslintMeta(),
  components: eslintComponents(),
  models: eslintModels(),
  structure: eslintStructure(),
  "design-system": eslintDesignSystem(),
  "explicit-behavior": eslintExplicitBehavior(),
  "named-values": eslintNamedValues(),
  "modern-syntax": eslintModernSyntax(),
  "modular-code": eslintModularCode(),
  "react-effects": eslintReactEffects(),
  tests: eslintTests(),
};

function isTstrRule(name: string): boolean {
  return name.startsWith(TSTR_PREFIX);
}

describe("intent presets", () => {
  const allRules = Object.keys(rules).map((name) => `${TSTR_PREFIX}${name}`).toSorted();

  it("enable every tstr rule exactly once in oxlint", () => {
    const enabled = Object.values(oxlintPresets).flatMap((preset) => Object.keys(preset.rules ?? {}));
    expect(enabled.filter(isTstrRule).toSorted()).toEqual(allRules);
  });

  it("enable every tstr rule exactly once in ESLint", () => {
    const enabled = Object.values(eslintPresets).flatMap((preset) => Object.keys(preset[0]?.rules ?? {}));
    expect(enabled.filter(isTstrRule).toSorted()).toEqual(allRules);
  });

  it("enable each tstr rule in the preset of its category", () => {
    const enabled = Object.entries(oxlintPresets).flatMap(([name, preset]) =>
      Object.keys(preset.rules ?? {}).filter(isTstrRule).map((rule) => [rule, name]),
    );
    const categories = Object.entries(rules).map(([name, rule]) => [`${TSTR_PREFIX}${name}`, rule.meta.docs?.category]);
    expect(Object.fromEntries(enabled)).toEqual(Object.fromEntries(categories));
  });

  it.each(Object.entries(oxlintPresets))("load the tstr plugin in oxlint %s", (_, preset) => {
    expect(preset.jsPlugins).toContain("@tstr/linter");
  });

  it.each(Object.entries(eslintPresets))("load the tstr plugin in ESLint %s", (name, preset) => {
    expect(preset[0]?.name).toBe(`${TSTR_PREFIX}${name}`);
    expect(preset[0]?.plugins?.["tstr"]).toBe(tstr);
  });
});

describe("design-system preset", () => {
  const designSystemRules = [
    ...Object.keys(shadcn.rules).map((name) => `${SHADCN_PREFIX}${name}`),
    "tstr/classes-to-component",
    "tstr/icon-button-tooltip",
    "tstr/icon-size-classes",
    "tstr/prefer-ui-primitives",
  ].toSorted();

  it("enables every @shadcn/lint rule and the design-system tstr rules in oxlint", () => {
    expect(Object.keys(oxlintDesignSystem().rules ?? {}).toSorted()).toEqual(designSystemRules);
    expect(oxlintDesignSystem().jsPlugins).toContain("@shadcn/lint");
  });

  it("enables every @shadcn/lint rule and the design-system tstr rules in ESLint", () => {
    expect(Object.keys(eslintDesignSystem()[0]?.rules ?? {}).toSorted()).toEqual(designSystemRules);
    expect(eslintDesignSystem()[0]?.plugins?.["shadcn"]).toBe(shadcn);
  });
});

describe("design-system without shadcn", () => {
  it("keeps only its own rules and plugin", () => {
    const oxlint = oxlintDesignSystem({ shadcn: false });
    expect(Object.keys(oxlint.rules ?? {}).toSorted()).toEqual([
      "tstr/classes-to-component",
      "tstr/icon-button-tooltip",
      "tstr/icon-size-classes",
      "tstr/prefer-ui-primitives",
    ]);
    expect(oxlint.jsPlugins).toEqual(["@tstr/linter"]);
    expect(eslintDesignSystem({ shadcn: false })[0]?.plugins).not.toHaveProperty("shadcn");
  });
});

describe("preset options", () => {
  const durationOptions = { allowedFiles: ["motion.tokens.ts"] };
  const restyleOptions = { allow: ["layout"], contracts: [{ pattern: "^Row$", message: { spacing: "Use gap." } }] };

  it("reach their rule and leave the others on their defaults", () => {
    const expected = { "tstr/no-literal-duration": ["error", durationOptions], "tstr/no-raw-fetch": "error" };
    const options = { "no-literal-duration": durationOptions };
    expect(oxlintMaintaining(options).rules).toMatchObject(expected);
    expect(eslintMaintaining(options)[0]?.rules).toMatchObject(expected);
  });

  it("reach @shadcn/lint rules", () => {
    const expected = { "shadcn/no-restyle": ["error", restyleOptions], "shadcn/no-raw-colors": "error" };
    const options = { "no-restyle": restyleOptions };
    expect(oxlintDesignSystem(options).rules).toMatchObject(expected);
    expect(eslintDesignSystem(options)[0]?.rules).toMatchObject(expected);
  });
});

describe("layout", () => {
  const layout = defineLayout({
    sourceRoot: "app",
    aliases: { "~/": "app" },
    componentFolders: ["views"],
    vendored: ["views/ui", "lib/highlighter.tsx"],
  });

  it("reaches every rule that reads folders", () => {
    expect(oxlintStructure({ layout }).rules).toMatchObject({
      "tstr/concern-folder-size": ["error", { sourceRoot: "app" }],
      "tstr/module-boundaries": ["error", { sourceRoot: "app", aliases: { "~/": "app" } }],
      "tstr/shared-component-names": [
        "error",
        { sourceRoot: "app", componentFolders: ["views"], ignoredFolders: ["views/ui", "lib/highlighter.tsx", "components/shared"] },
      ],
      "tstr/single-use-file-grouping": ["error", { ignoredFolders: ["views/ui", "lib/highlighter.tsx"] }],
    });
    expect(eslintComponents({ layout })[0]?.rules).toMatchObject({
      "tstr/main-component-first": ["error", { componentFolders: ["views"], ignoredFolders: ["views/ui", "lib/highlighter.tsx"] }],
    });
    expect(oxlintDesignSystem({ layout }).rules).toMatchObject({
      "tstr/classes-to-component": ["error", { ignoredFolders: ["views/ui", "lib/highlighter.tsx"] }],
      "tstr/icon-size-classes": "error",
      "tstr/prefer-ui-primitives": ["error", { sourceRoot: "app", primitiveFolders: ["views/ui", "lib/highlighter.tsx"] }],
    });
  });

  it("gives way to options passed for a rule", () => {
    const rules = oxlintStructure({ layout, "concern-folder-size": { sourceRoot: "lib" } }).rules;
    expect(rules?.["tstr/concern-folder-size"]).toEqual(["error", { sourceRoot: "lib" }]);
  });

  it("leaves rules on their defaults when absent", () => {
    expect(oxlintStructure().rules?.["tstr/module-boundaries"]).toBe("error");
    expect(oxlintComponents().rules?.["tstr/main-component-first"]).toBe("error");
  });
});

describe("vendored", () => {
  const layout = defineLayout({ vendored: ["components/ui", "lib/highlighter.tsx"] });
  const files = ["**/components/ui", "**/components/ui/**", "**/lib/highlighter.tsx", "**/lib/highlighter.tsx/**"];

  it("turns off every rule of the given presets in vendored files in oxlint", () => {
    const [override] = oxlintVendored(layout, [oxlintTypes(), oxlintNamedValues()]).overrides ?? [];
    expect(override?.files).toEqual(files);
    expect(override?.jsPlugins).toEqual(["@tstr/linter"]);
    expect(override?.rules).toEqual({
      "tstr/no-type-casts": "off",
      "tstr/no-utility-types": "off",
      "tstr/no-enum": "off",
      "tstr/no-unvalidated-json": "off",
      "no-magic-numbers": "off",
      "tstr/no-literal-comparison": "off",
      "tstr/named-conditions": "off",
    });
  });

  it("turns off every rule of the given presets in vendored files in ESLint", () => {
    const [config] = eslintVendored(layout, [eslintTypes(), eslintNamedValues()]);
    expect(config?.files).toEqual(files);
    expect(Object.keys(config?.rules ?? {}).toSorted()).toEqual([
      "@typescript-eslint/no-magic-numbers",
      "tstr/named-conditions",
      "tstr/no-enum",
      "tstr/no-literal-comparison",
      "tstr/no-type-casts",
      "tstr/no-unvalidated-json",
      "tstr/no-utility-types",
    ]);
  });
});

describe("oxlint rules the presets replace", () => {
  it("turns off import/no-unassigned-import in explicit-behavior", () => {
    const preset = oxlintExplicitBehavior();
    expect(preset.plugins).toContain("import");
    expect(preset.rules?.["import/no-unassigned-import"]).toBe("off");
  });

  it("turns off react/react-in-jsx-scope in components", () => {
    const preset = oxlintComponents();
    expect(preset.plugins).toContain("react");
    expect(preset.rules?.["react/react-in-jsx-scope"]).toBe("off");
  });
});

describe("only-export-components", () => {
  const layout = defineLayout({ vendored: ["design"] });
  const skipped = ["**/design", "**/design/**", "**/*.stories.*", "**/*.test.*", "**/*.spec.*"];

  it("is off in vendored, story and test files in oxlint", () => {
    expect(oxlintComponents({ layout }).overrides).toEqual([
      { files: skipped, rules: { "react/only-export-components": "off" } },
    ]);
  });

  it("is off in vendored, story and test files in ESLint", () => {
    const [, rule, off] = eslintComponents({ layout });
    expect(rule?.rules?.["react-refresh/only-export-components"]).toEqual([
      "error",
      { allowConstantExport: true, allowExportNames: [] },
    ]);
    expect(off?.files).toEqual(skipped);
    expect(off?.rules).toEqual({ "react-refresh/only-export-components": "off" });
  });

  it("is off in the entries of isolated modules and their submodules", () => {
    const layers = [
      { name: "shared", paths: ["lib"] },
      { name: "features", paths: ["features/*"], isolated: true, submodules: { paths: ["{name}.*"] } },
      { name: "services", paths: ["session"], isolated: true, entries: ["index", "public"] },
    ];
    const files = oxlintComponents({ layout: defineLayout({ sourceRoot: "app", vendored: [], layers }) }).overrides?.[0]?.files;
    expect(files).toEqual([
      "**/*.stories.*",
      "**/*.test.*",
      "**/*.spec.*",
      "app/features/*/**/index.*",
      "app/session/index.*",
      "app/session/public.*",
    ]);
  });

  it("reads entries from the default source root", () => {
    const layers = [{ name: "features", paths: ["features/*"], isolated: true }];
    const files = oxlintComponents({ layout: defineLayout({ vendored: [], layers }) }).overrides?.[0]?.files;
    expect(files).toContain("src/features/*/index.*");
  });
});
