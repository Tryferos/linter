import { ESLintUtils } from "@typescript-eslint/utils";

export interface TstrRuleDocs {
  /** Rule needs TS type information. Type-aware rules are ESLint-only (oxlint JS plugins get no type info). */
  requiresTypeChecking?: boolean;
}

export const createRule = ESLintUtils.RuleCreator<TstrRuleDocs>(
  (name) => `https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/${name}/${name}.md`,
);
