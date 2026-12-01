import { RuleTester } from "oxlint/plugins-dev";

export type OxlintRule = Parameters<RuleTester["run"]>[1];

export const oxlintTesterConfig: RuleTester.Config = { languageOptions: { parserOptions: { lang: "ts" } } };

/**
 * Rules are authored against typescript-eslint's types. oxlint's JS plugin API is ESLint-compatible at
 * runtime but its TS types are declared independently, so we narrow with a runtime check instead of a cast.
 */
export function isOxlintRule(rule: unknown): rule is OxlintRule {
  return typeof rule === "object" && rule !== null && "create" in rule && typeof rule.create === "function";
}
