import type { OxlintConfig } from "oxlint";
import { designSystemRules } from "../design-system-rules.ts";

export const designSystem: OxlintConfig = {
  jsPlugins: ["@shadcn/lint"],
  rules: designSystemRules,
};

export default designSystem;
