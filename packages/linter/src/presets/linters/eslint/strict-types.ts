import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { TYPESCRIPT_FILES } from "../typescript-files.ts";

const typescriptEslintPresets = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked];

/**
 * WHAT: Turns on typescript-eslint's strict and stylistic type-aware rules, and bans unsafe type assertions and
 * `void` expressions.
 *
 * WHY: `any`, unsafe assertions and unhandled promises get past the compiler and only fail at runtime.
 */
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
