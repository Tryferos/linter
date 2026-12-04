import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { strictTypesRules, TYPESCRIPT_FILES } from "../../strict-types.ts";

const typescriptEslintPresets = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked];

export function strictTypes(): Linter.Config[] {
  return [
    ...typescriptEslintPresets.map((config) => ({ ...config, files: TYPESCRIPT_FILES })),
    {
      name: "tstr/strict-types",
      files: TYPESCRIPT_FILES,
      languageOptions: { parserOptions: { projectService: true } },
      rules: strictTypesRules.eslint,
    },
  ];
}

export default strictTypes;
