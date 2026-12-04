import type { Linter } from "eslint";
import { type ComponentsOptions, componentsRules } from "../../categories/components.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ComponentsOptions };

export function components(options?: ComponentsOptions): Linter.Config[] {
  return [
    {
      name: "tstr/components",
      plugins: { tstr: tstrPlugin },
      rules: componentsRules(options),
    },
  ];
}

export default components;
