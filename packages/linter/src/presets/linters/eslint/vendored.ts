import type { Linter } from "eslint";
import { type Layout, vendoredFiles } from "../../layout.ts";

/**
 * Turns off every rule of `presets` in the layout's vendored files, such as generated shadcn components. Put it after
 * the presets it relaxes.
 */
export function vendored(layout: Layout, presets: Linter.Config[][]): Linter.Config[] {
  const rules = presets.flat().flatMap((config) => Object.keys(config.rules ?? {}));
  return [
    {
      name: "tstr/vendored",
      files: vendoredFiles(layout),
      rules: Object.fromEntries(rules.map((rule) => [rule, "off"])),
    },
  ];
}

export default vendored;
