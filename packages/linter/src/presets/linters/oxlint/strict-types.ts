import type { OxlintConfig } from "oxlint";
import { compilerCoveredRules, strictTypesRules, TYPESCRIPT_FILES } from "../../strict-types.ts";

export function strictTypes(): OxlintConfig {
  return {
    plugins: ["typescript"],
    options: { typeAware: true },
    rules: strictTypesRules.oxlint,
    overrides: [{ files: TYPESCRIPT_FILES, rules: compilerCoveredRules }],
  };
}

export default strictTypes;
