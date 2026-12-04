import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { TYPESCRIPT_FILES } from "../../typescript-files.ts";

const typescriptEslintPresets = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked];

export function strictTypes(): Linter.Config[] {
  return [
    ...typescriptEslintPresets.map((config) => ({ ...config, files: TYPESCRIPT_FILES })),
    {
      name: "tstr/strict-types",
      files: TYPESCRIPT_FILES,
      languageOptions: { parserOptions: { projectService: true } },
      rules: {
        "no-void": ["error", { allowAsStatement: true }],
        "@typescript-eslint/no-unsafe-type-assertion": "error",
        "@typescript-eslint/consistent-type-definitions": "off",
        "@typescript-eslint/consistent-indexed-object-style": "off",
      },
    },
  ];
}

export default strictTypes;
