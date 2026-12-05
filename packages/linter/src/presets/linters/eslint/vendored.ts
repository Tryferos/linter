import type { Linter } from "eslint";
import { type Layout, VENDORED_KEPT_RULES, vendoredFiles } from "../../layout.ts";

/**
 * Turns off the rules of `presets` in the layout's vendored files, such as generated shadcn components, except the
 * ones that catch bugs. Put it after the presets it relaxes.
 */
export function vendored(layout: Layout, presets: Linter.Config[][]): Linter.Config[] {
  const rules = presets
    .flat()
    .flatMap((config) => Object.keys(config.rules ?? {}))
    .filter((rule) => !VENDORED_KEPT_RULES.includes(rule));
  return [
    {
      name: "tstr/vendored",
      files: vendoredFiles(layout),
      rules: Object.fromEntries(rules.map((rule) => [rule, "off"])),
    },
  ];
}

export default vendored;
