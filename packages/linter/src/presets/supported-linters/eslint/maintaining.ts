import type { Linter } from "eslint";
import { type MaintainingOptions, maintainingRules } from "../../categories/maintaining.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { MaintainingOptions };

export function maintaining(options?: MaintainingOptions): Linter.Config[] {
  return [
    {
      name: "tstr/maintaining",
      plugins: { tstr: tstrPlugin },
      rules: maintainingRules(options),
    },
  ];
}

export default maintaining;
