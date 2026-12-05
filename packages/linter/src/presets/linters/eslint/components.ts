import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { type ComponentsOptions, componentsRules, typeAliasRules } from "../../components.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ComponentsOptions };

export function components(options?: ComponentsOptions): Linter.Config[] {
  return [
    {
      name: "tstr/components",
      plugins: { tstr: tstrPlugin, "@typescript-eslint": tseslint.plugin },
      rules: { ...componentsRules(options), ...typeAliasRules.eslint },
    },
  ];
}

export default components;
