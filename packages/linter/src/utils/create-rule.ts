import { ESLintUtils } from "@typescript-eslint/utils";

export type RuleCategory =
  | "types"
  | "naming"
  | "maintaining"
  | "meta"
  | "components"
  | "models"
  | "structure"
  | "design-system"
  | "explicit-behavior"
  | "named-values"
  | "modern-syntax"
  | "modular-code"
  | "react-effects";

export interface TstrRuleDocs {
  /** Intent preset that enables the rule. */
  category: RuleCategory;
  /** Rule needs TS type information. Type-aware rules are ESLint-only (oxlint JS plugins get no type info). */
  requiresTypeChecking?: boolean;
}

export const createRule = ESLintUtils.RuleCreator<TstrRuleDocs>(
  (name) => `https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules/${name}/${name}.md`,
);
