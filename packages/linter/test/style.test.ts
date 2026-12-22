import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Linter } from "eslint";
import type { OxlintConfig } from "oxlint";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BUG_RULES, isBugRule } from "../src/presets/bug-rules.ts";
import { tstr as eslintTstr } from "../src/presets/linters/eslint/tstr.ts";
import { tstr as oxlintTstr } from "../src/presets/linters/oxlint/tstr.ts";
import { reportStyle, type TstrOptions } from "../src/presets/tstr.ts";

const packages = [
  "@eslint-react/eslint-plugin",
  "eslint-plugin-react-refresh",
  "eslint-plugin-unicorn",
  "react",
  "tailwindcss",
  "typescript-eslint",
];

let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-style-"));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: Object.fromEntries(packages.map((name) => [name, "1"])) }));
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(cwd, { recursive: true, force: true });
});

function enabled(rules: object = {}): string[] {
  return Object.entries<unknown>({ ...rules }).flatMap(([rule, entry]) => (entry === "off" ? [] : [rule]));
}

function oxlintRules(options: TstrOptions): string[] {
  const { extends: presets = [] }: OxlintConfig = oxlintTstr({ cwd, strictTypes: false, ...options });
  return presets.flatMap((preset) => (typeof preset === "string" ? [] : enabled(preset.rules)));
}

async function eslintRules(options: TstrOptions): Promise<string[]> {
  const configs: Linter.Config[] = await eslintTstr({ cwd, strictTypes: false, ...options });
  return configs.flatMap(({ rules }) => enabled(rules));
}

describe.each([
  ["oxlint", oxlintRules],
  ["eslint", eslintRules],
] as const)("style in %s", (_, rulesOf) => {
  it("leaves only rules that find bugs without it", async () => {
    const rules = await rulesOf({});
    expect(rules).toContain("tstr/no-swallowed-error");
    expect(rules).toContain("tstr/no-import-cycle");
    expect(rules).toContain("tstr/no-hollow-tests");
    expect(rules.filter((rule) => !isBugRule(rule, "structure") && rule !== "tstr/no-hollow-tests")).toEqual([]);
  });

  it("adds the rules about style with it", async () => {
    const [bugs, all] = await Promise.all([rulesOf({ style: false }), rulesOf({ style: true })]);
    expect(all).toEqual(expect.arrayContaining([...bugs, "tstr/type-placement", "tstr/identifier-casing", "tstr/no-enum", "max-lines"]));
  });

  it("runs all rules of a preset that is turned on by hand", async () => {
    const rules = await rulesOf({ naming: true, modularCode: { maxParams: 2 } });
    expect(rules).toEqual(expect.arrayContaining(["tstr/identifier-casing", "max-params"]));
    expect(rules).not.toContain("tstr/no-enum");
  });

  it("leaves out a preset that is turned off", async () => {
    expect(await rulesOf({ style: true, naming: false })).not.toContain("tstr/identifier-casing");
  });
});

it("lists only rules that a preset has", async () => {
  const known = new Set([...oxlintRules({ style: true }), ...(await eslintRules({ style: true }))]);
  expect([...BUG_RULES].filter((rule) => !known.has(rule))).toEqual([]);
});

it("keeps the rules that presets turn off", () => {
  const { extends: presets = [] } = oxlintTstr({ cwd });
  const rules = presets.map((preset) => (typeof preset === "string" ? {} : { ...preset.rules }));
  expect(rules).toContainEqual({ "react/react-in-jsx-scope": "off" });
});

it("says that the style rules are off until the project decides", () => {
  const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  reportStyle({ style: false });
  reportStyle({ style: true });
  expect(write).not.toHaveBeenCalled();
});
