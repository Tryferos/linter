import type { Linter } from "eslint";
import { modelsRules } from "../../categories/models.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export function models(): Linter.Config[] {
  return [
    {
      name: "tstr/models",
      plugins: { tstr: tstrPlugin },
      rules: modelsRules,
    },
  ];
}

export default models;
