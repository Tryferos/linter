import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { ESLint, type Linter } from "eslint";
import type { OxlintConfig } from "oxlint";
import tseslint from "typescript-eslint";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { explicitBehavior as eslintExplicitBehavior } from "../src/presets/linters/eslint/explicit-behavior.ts";
import { modernSyntax as eslintModernSyntax } from "../src/presets/linters/eslint/modern-syntax.ts";
import { modularCode as eslintModularCode } from "../src/presets/linters/eslint/modular-code.ts";
import { namedValues as eslintNamedValues } from "../src/presets/linters/eslint/named-values.ts";
import { reactCompiler as eslintReactCompiler } from "../src/presets/linters/eslint/react-compiler.ts";
import { components as eslintComponents } from "../src/presets/linters/eslint/components.ts";
import { reactEffects as eslintReactEffects } from "../src/presets/linters/eslint/react-effects.ts";
import { strictTypes as eslintStrictTypes } from "../src/presets/linters/eslint/strict-types.ts";
import { explicitBehavior as oxlintExplicitBehavior } from "../src/presets/linters/oxlint/explicit-behavior.ts";
import { modernSyntax as oxlintModernSyntax } from "../src/presets/linters/oxlint/modern-syntax.ts";
import { modularCode as oxlintModularCode } from "../src/presets/linters/oxlint/modular-code.ts";
import { namedValues as oxlintNamedValues } from "../src/presets/linters/oxlint/named-values.ts";
import { reactCompiler as oxlintReactCompiler } from "../src/presets/linters/oxlint/react-compiler.ts";
import { components as oxlintComponents } from "../src/presets/linters/oxlint/components.ts";
import { reactEffects as oxlintReactEffects } from "../src/presets/linters/oxlint/react-effects.ts";
import { compilerCoveredRules, strictTypesRules } from "../src/presets/strict-types.ts";
import { strictTypes as oxlintStrictTypes } from "../src/presets/linters/oxlint/strict-types.ts";

interface PresetCase {
  name: string;
  oxlint: OxlintConfig;
  eslint: Linter.Config[];
  code: string;
  oxlintRules: string[];
  eslintRules: string[];
}

const FIXTURE = "fixture.tsx";
const PACKAGE_ROOT = join(import.meta.dirname, "..");
const TSTR_SOURCE = join(PACKAGE_ROOT, "src/index.ts");
const OXLINT_BIN = join(dirname(createRequire(import.meta.url).resolve("oxlint/package.json")), "bin/oxlint");

const presetCases: PresetCase[] = [
  {
    name: "strict-types",
    oxlint: oxlintStrictTypes(),
    eslint: eslintStrictTypes(),
    code: `
      import { ReactNode } from "react";
      type Props = { title: string; icon?: ReactNode };
      export interface Labels { [name: string]: string }
      export type Flags = { [name in "a" | "b"]: boolean };
      async function save(props: Props): Promise<string> { return await Promise.resolve(props.title); }
      save({ title: "a" });
      void save({ title: "b" });
      export const parsed = JSON.parse("{}") as Props;
      export function label(size: "small" | "large"): string {
        switch (size) {
          case "small": return "S";
        }
        return "";
      }
      export const sorted = (ages: number[]) => ages.toSorted();
      export const badge = (count: number) => count && "items";
    `,
    oxlintRules: [
      "typescript(consistent-type-imports)",
      "typescript(no-floating-promises)",
      "typescript(no-unsafe-type-assertion)",
      "typescript(require-array-sort-compare)",
      "typescript(strict-boolean-expressions)",
      "typescript(switch-exhaustiveness-check)",
    ],
    eslintRules: [
      "@typescript-eslint/consistent-type-imports",
      "@typescript-eslint/no-floating-promises",
      "@typescript-eslint/no-unsafe-type-assertion",
      "@typescript-eslint/require-array-sort-compare",
      "@typescript-eslint/strict-boolean-expressions",
      "@typescript-eslint/switch-exhaustiveness-check",
    ],
  },
  {
    name: "explicit-behavior",
    oxlint: oxlintExplicitBehavior(),
    eslint: eslintExplicitBehavior(),
    code: `
      export const isSame = (a: unknown, b: unknown) => a == b;
      export const save = <button>Save</button>;
      export const close = <button type="button">Close</button>;
      import "./setup";
      import "./globals.css";
      export const list = (names: string[]) => names.map((name, index) => <li key={index}>{name}</li>);
    `,
    oxlintRules: [
      "eslint(eqeqeq)",
      "react(button-has-type)",
      "react(no-array-index-key)",
      "tstr(no-side-effect-imports)",
    ],
    eslintRules: [
      "@eslint-react/dom-no-missing-button-type",
      "@eslint-react/no-array-index-key",
      "eqeqeq",
      "tstr/no-side-effect-imports",
    ],
  },
  {
    name: "modern-syntax",
    oxlint: oxlintModernSyntax(),
    eslint: eslintModernSyntax(),
    code: `
      const roles = ["admin", "editor", "author"];
      export const hasRole = (role: string) => roles.includes(role);
      export const isRole = (role: string) => !roles.includes(role);
      export const wrap = (role: string) => ({ role: role });
      export const dashed = (text: string) => text.replace(/ /g, "-");
      export const byRole = (roles: string[]) => roles.reduce((all, role) => ({ ...all, [role]: true }), {});
    `,
    oxlintRules: [
      "eslint(object-shorthand)",
      "tstr(no-accumulating-spread)",
      "unicorn(prefer-set-has)",
      "unicorn(prefer-string-replace-all)",
    ],
    eslintRules: [
      "object-shorthand",
      "tstr/no-accumulating-spread",
      "unicorn/prefer-set-has",
      "unicorn/prefer-string-replace-all",
    ],
  },
  {
    name: "modular-code",
    oxlint: oxlintModularCode(),
    eslint: eslintModularCode(),
    code: `
      export function nested(a: boolean, b: boolean, c: boolean, d: boolean, e: boolean) {
        if (a) { if (b) { if (c) { if (d) { return a ? 1 : b ? 2 : 3; } } } }
        return 0;
      }
      export function guard(a: boolean) {
        if (a) { throw new Error("a"); } else { return 1; }
      }
    `,
    oxlintRules: [
      "eslint(max-depth)",
      "eslint(max-params)",
      "eslint(no-nested-ternary)",
      "tstr(cognitive-complexity)",
      "tstr(no-else-after-guard)",
    ],
    eslintRules: [
      "max-depth",
      "max-params",
      "no-nested-ternary",
      "tstr/cognitive-complexity",
      "tstr/no-else-after-guard",
    ],
  },
  {
    name: "named-values",
    oxlint: oxlintNamedValues(),
    eslint: eslintNamedValues(),
    code: `
      type Size = 2 | 4;
      const maxItems = 12;
      export const isFull = (items: Size[]) => items.length - 1 > maxItems;
      export const isLong = (items: Size[]) => items.length > 42;
      export const isDraft = (status: string) => status === "draft";
    `,
    oxlintRules: ["eslint(no-magic-numbers)", "tstr(no-literal-comparison)"],
    eslintRules: ["@typescript-eslint/no-magic-numbers", "tstr/no-literal-comparison"],
  },
  {
    name: "modular-code with a long switch",
    oxlint: oxlintModularCode(),
    eslint: eslintModularCode(),
    code: `
      export function label(key: number) {
        switch (key) {
          ${Array.from({ length: 12 }, (_, key) => `case ${key}: return "${key}";`).join("\n")}
          default: return "";
        }
      }
    `,
    oxlintRules: [],
    eslintRules: [],
  },
  {
    name: "modular-code with options",
    oxlint: oxlintModularCode({ maxParams: 5 }),
    eslint: eslintModularCode({ maxParams: 5 }),
    code: `
      export const five = (a: number, b: number, c: number, d: number, e: number) => [a, b, c, d, e];
      export const nested = (a: boolean, b: boolean) => (a ? 1 : b ? 2 : 3);
    `,
    oxlintRules: ["eslint(no-nested-ternary)"],
    eslintRules: ["no-nested-ternary"],
  },
  {
    name: "named-values with options",
    oxlint: oxlintNamedValues({ ignore: [42] }),
    eslint: eslintNamedValues({ ignore: [42] }),
    code: `export const isLong = (items: string[]) => items.length > 42;`,
    oxlintRules: [],
    eslintRules: [],
  },
  {
    name: "react-compiler",
    oxlint: oxlintReactCompiler(),
    eslint: eslintReactCompiler(),
    code: `import { useMemo, useState } from "react"; export const hooks = [useMemo, useState];`,
    oxlintRules: ["eslint(no-restricted-imports)"],
    eslintRules: ["no-restricted-imports"],
  },
  {
    name: "components",
    oxlint: oxlintComponents(),
    eslint: eslintComponents(),
    code: `
      export const pageSize = 20;
      export const metadata = { title: "Users" };
      export function Users() { return <p>{pageSize}</p>; }
    `,
    oxlintRules: ["react(only-export-components)"],
    eslintRules: ["react-refresh/only-export-components"],
  },
  {
    name: "components with Next",
    oxlint: oxlintComponents({ layout: { framework: "next" } }),
    eslint: eslintComponents({ layout: { framework: "next" } }),
    code: `
      export const pageSize = 20;
      export const metadata = { title: "Users" };
      export function Users() { return <p>{pageSize}</p>; }
    `,
    oxlintRules: [],
    eslintRules: [],
  },
  {
    name: "components without react-refresh",
    oxlint: oxlintComponents(),
    eslint: eslintComponents({ reactRefresh: false }),
    code: `
      export const formatName = (name: string) => name.trim();
      export function Users() { return <p>{formatName("a")}</p>; }
    `,
    oxlintRules: ["react(only-export-components)"],
    eslintRules: [],
  },
  {
    name: "react-effects",
    oxlint: oxlintReactEffects(),
    eslint: eslintReactEffects(),
    code: `
      import { useEffect, useState } from "react";
      export function FullName({ first, last }: { first: string; last: string }) {
        const [fullName, setFullName] = useState("");
        useEffect(() => { setFullName(first + " " + last); }, [first, last]);
        return <p>{fullName}</p>;
      }
      export function Counter({ step }: { step: number }) {
        const [count, setCount] = useState(0);
        useEffect(() => { document.title = String(count + step); }, [count]);
        return <p>{count}</p>;
      }
      export function Users() {
        useEffect(() => { void fetch("/users"); }, []);
        return null;
      }
    `,
    oxlintRules: [
      "react(set-state-in-effect)",
      "react-hooks(exhaustive-deps)",
      "react-you-might-not-need-an-effect(no-derived-state)",
      "tstr(no-restricted-effect-calls)",
    ],
    eslintRules: [
      "react-hooks/exhaustive-deps",
      "react-hooks/set-state-in-effect",
      "react-you-might-not-need-an-effect/no-derived-state",
      "tstr/no-restricted-effect-calls",
    ],
  },
];

let projectDir = "";

beforeAll(() => {
  projectDir = mkdtempSync(join(PACKAGE_ROOT, ".preset-test-"));
  const tsconfig = { compilerOptions: { strict: true, jsx: "preserve", lib: ["es2023"], types: [] }, include: [FIXTURE] };
  writeFileSync(join(projectDir, "tsconfig.json"), JSON.stringify(tsconfig));
});

afterAll(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

function uniqueSorted(names: string[]): string[] {
  return [...new Set(names)].toSorted();
}

function runOxlint(preset: OxlintConfig): string[] {
  const jsPlugins = preset.jsPlugins?.map((plugin) => (plugin === "@tstr/linter" ? TSTR_SOURCE : plugin));
  const config = { ...preset, jsPlugins, categories: { correctness: "off" } };
  writeFileSync(join(projectDir, "oxlintrc.json"), JSON.stringify(config));
  const { stdout, stderr } = spawnSync(
    process.execPath,
    [OXLINT_BIN, "-c", "oxlintrc.json", "--format", "json", FIXTURE],
    { cwd: projectDir, encoding: "utf8" },
  );
  if (!stdout.startsWith("{")) throw new Error(`oxlint failed:\n${stdout}${stderr}`);
  const report: { diagnostics: { code: string }[] } = JSON.parse(stdout);
  return uniqueSorted(report.diagnostics.map(({ code }) => code));
}

async function runEslint(preset: Linter.Config[]): Promise<string[]> {
  const parserConfig: Linter.Config = {
    files: ["**/*.tsx"],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
  };
  const eslint = new ESLint({
    cwd: projectDir,
    overrideConfigFile: true,
    overrideConfig: [parserConfig, ...preset],
  });
  const [result] = await eslint.lintFiles([FIXTURE]);
  return uniqueSorted((result?.messages ?? []).map(({ ruleId, message }) => ruleId ?? message));
}

describe.each(presetCases)("$name preset", ({ oxlint, eslint, code, oxlintRules, eslintRules }) => {
  beforeAll(() => {
    writeFileSync(join(projectDir, FIXTURE), code);
  });

  it("reports in oxlint", () => {
    expect(runOxlint(oxlint)).toEqual(oxlintRules);
  });

  it("reports in ESLint", async () => {
    expect(await runEslint(eslint)).toEqual(eslintRules);
  });
});

describe("strict-types rule list for oxlint", () => {
  const RULES_ONLY_OFF_IN_ESLINT = ["no-dupe-args", "no-new-symbol", "no-return-await"];
  const PROJECT_CHOICES = ["consistent-type-definitions", "consistent-indexed-object-style"];
  const ADDED_RULES = [
    "consistent-return",
    "consistent-type-imports",
    "no-unsafe-type-assertion",
    "no-void",
    "require-array-sort-compare",
    "strict-boolean-expressions",
    "switch-exhaustiveness-check",
  ];

  const baseName = (rule: string) => rule.replace(/^(@typescript-eslint|typescript)\//, "");

  it("matches typescript-eslint's strict and stylistic presets", () => {
    const upstream = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked]
      .flatMap((config) => Object.keys(config.rules ?? {}))
      .map(baseName)
      .filter((rule) => !PROJECT_CHOICES.includes(rule) && !RULES_ONLY_OFF_IN_ESLINT.includes(rule));
    const listed = Object.keys({ ...strictTypesRules.oxlint, ...compilerCoveredRules }).map(baseName);
    expect(uniqueSorted(listed)).toEqual(uniqueSorted([...upstream, ...ADDED_RULES]));
  });
});
