import type { OxlintConfig } from "oxlint";
import { TYPESCRIPT_FILES } from "../../typescript-files.ts";
import { compilerCoveredRules, strictTypesRules } from "./strict-types-rules.ts";

export function strictTypes(): OxlintConfig {
  return {
    plugins: ["typescript"],
    options: { typeAware: true },
    rules: strictTypesRules,
    overrides: [{ files: TYPESCRIPT_FILES, rules: compilerCoveredRules }],
  };
}

export default strictTypes;
