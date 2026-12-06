import type { Linter } from "eslint";
import type { PreferredApi } from "../../../rules/preferred-apis/preferred-apis.ts";
import { type MaintainingOptions, maintainingRules } from "../../maintaining.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { MaintainingOptions, PreferredApi };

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
