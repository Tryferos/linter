import { plugin as shadcn } from "@shadcn/lint";
import type { Linter } from "eslint";
import { designSystemRules } from "../design-system-rules.ts";

export const designSystem: Linter.Config[] = [
  {
    name: "tstr/design-system",
    plugins: { shadcn },
    rules: designSystemRules,
  },
];

export default designSystem;
