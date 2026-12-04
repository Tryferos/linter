import type { OxlintConfig } from "oxlint";
import { type DesignSystemOptions, designSystemRules } from "../../categories/design-system.ts";

export type { DesignSystemOptions };

export function designSystem(options?: DesignSystemOptions): OxlintConfig {
  return {
    jsPlugins: ["@shadcn/lint", "@tstr/linter"],
    rules: designSystemRules(options),
  };
}

export default designSystem;
