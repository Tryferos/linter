import { plugin as shadcn } from "@shadcn/lint";
import type { Linter } from "eslint";
import { type DesignSystemOptions, designSystemRules } from "../../categories/design-system.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { DesignSystemOptions };

export function designSystem(options?: DesignSystemOptions): Linter.Config[] {
  return [
    {
      name: "tstr/design-system",
      plugins: { shadcn, tstr: tstrPlugin },
      rules: designSystemRules(options),
    },
  ];
}

export default designSystem;
