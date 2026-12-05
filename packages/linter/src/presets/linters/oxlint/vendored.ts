import type { OxlintConfig } from "oxlint";
import { type Layout, VENDORED_KEPT_RULES, vendoredFiles } from "../../layout.ts";

function unique<Item>(items: Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = JSON.stringify(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function ruleNames(preset: OxlintConfig): string[] {
  const overrideRules = (preset.overrides ?? []).flatMap(({ rules }) => Object.keys(rules ?? {}));
  return [...Object.keys(preset.rules ?? {}), ...overrideRules];
}

/**
 * Turns off the rules of `presets` in the layout's vendored files, such as generated shadcn components, except the
 * ones that catch bugs. Extend it after the presets it relaxes.
 */
export function vendored(layout: Layout, presets: OxlintConfig[]): OxlintConfig {
  const rules = presets
    .flatMap(ruleNames)
    .filter((rule) => !VENDORED_KEPT_RULES.includes(rule))
    .map((rule) => [rule, "off"] as const);
  const jsPlugins = unique(presets.flatMap((preset) => preset.jsPlugins ?? []));
  const plugins = unique(presets.flatMap((preset) => preset.plugins ?? []));
  return {
    overrides: [{ files: vendoredFiles(layout), plugins, jsPlugins, rules: Object.fromEntries(rules) }],
  };
}

export default vendored;
