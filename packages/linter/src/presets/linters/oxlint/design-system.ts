import type { OxlintConfig } from "oxlint";
import { type DesignSystemOptions, designSystemRules } from "../../design-system.ts";

export type { DesignSystemOptions };

export function designSystem(options?: DesignSystemOptions): OxlintConfig {
  const shadcn = options?.shadcn ?? true;
  return {
    jsPlugins: shadcn ? ["@shadcn/lint", "@tstr/linter"] : ["@tstr/linter"],
    rules: designSystemRules(options),
  };
}

export default designSystem;
