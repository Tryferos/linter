import type { Linter } from "eslint";
import type { Layout } from "../../layout.ts";

const NEXT_FILES = ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"];

/**
 * React Compiler bailouts that are often unfixable, and React rules that TypeScript and React 19 make moot.
 */
const OFF_RULES = [
  "react-hooks/incompatible-library",
  "react-hooks/unsupported-syntax",
  "react/display-name",
  "react/jsx-no-undef",
  "react/jsx-uses-react",
  "react/jsx-uses-vars",
  "react/no-find-dom-node",
  "react/no-is-mounted",
  "react/no-render-return-value",
  "react/no-string-refs",
  "react/require-render-return",
];

/** Reported by `tstr/no-anonymous-default-export` while `structure` is on. */
const STRUCTURE_RULES = ["import/no-anonymous-default-export"];

export type NextOptions = {
  layout: Layout;
  /** Whether the `structure` preset is on. */
  structure: boolean;
};

function isWarning(entry: Linter.RuleEntry): boolean {
  const severity = Array.isArray(entry) ? entry[0] : entry;
  return severity === "warn" || severity === 1;
}

function asError(entry: Linter.RuleEntry): Linter.RuleEntry {
  return Array.isArray(entry) ? ["error", ...entry.slice(1)] : "error";
}

function turnOff(rules: string[]): Linter.RulesRecord {
  return Object.fromEntries(rules.map((rule) => [rule, "off"]));
}

/**
 * `eslint-config-next/core-web-vitals` with no warnings: its warnings become errors, and the rules that report what
 * TypeScript, React 19 or the presets already cover are off.
 */
export async function next({ structure }: NextOptions): Promise<Linter.Config[]> {
  const { default: coreWebVitals } = await import("eslint-config-next/core-web-vitals");
  const rules: Linter.RulesRecord = Object.assign({}, ...coreWebVitals.map((config) => config.rules));
  const errors = Object.entries(rules).flatMap(([rule, entry]) =>
    (entry !== undefined && isWarning(entry) ? [[rule, asError(entry)]] : []));
  const off = structure ? [...OFF_RULES, ...STRUCTURE_RULES] : OFF_RULES;
  return [
    ...coreWebVitals,
    { name: "tstr/next", files: NEXT_FILES, rules: { ...Object.fromEntries(errors), ...turnOff(off) } },
  ];
}

export default next;
