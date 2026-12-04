import type { Linter } from "eslint";
import { type MetaOptions, metaRules } from "../../categories/meta.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { MetaOptions };

export function meta(options?: MetaOptions): Linter.Config[] {
  return [
    {
      name: "tstr/meta",
      plugins: { tstr: tstrPlugin },
      rules: metaRules(options),
    },
  ];
}

export default meta;
