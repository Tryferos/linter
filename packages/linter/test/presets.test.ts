import { plugin as shadcn } from "@shadcn/lint";
import { describe, expect, it } from "vitest";
import { rules } from "../src/rules/index.ts";
import { designSystem as eslintDesignSystem } from "../src/presets/eslint/design-system.ts";
import { tstr as eslintTstr } from "../src/presets/eslint/tstr.ts";
import { designSystem as oxlintDesignSystem } from "../src/presets/oxlint/design-system.ts";
import { tstr as oxlintTstr } from "../src/presets/oxlint/tstr.ts";

const SHADCN_PREFIX = "shadcn/";

describe("tstr preset", () => {
  const expected = Object.keys(rules).map((name) => `tstr/${name}`);

  it("enables every tstr rule in oxlint", () => {
    expect(Object.keys(oxlintTstr.rules ?? {})).toEqual(expected);
  });

  it("enables every tstr rule in ESLint", () => {
    expect(Object.keys(eslintTstr[0]?.rules ?? {})).toEqual(expected);
  });
});

describe("design-system preset", () => {
  const shadcnRules = Object.keys(shadcn.rules).map((name) => `${SHADCN_PREFIX}${name}`);

  it("enables every @shadcn/lint rule in oxlint", () => {
    expect(Object.keys(oxlintDesignSystem.rules ?? {}).toSorted()).toEqual(shadcnRules.toSorted());
  });

  it("enables every @shadcn/lint rule in ESLint", () => {
    expect(Object.keys(eslintDesignSystem[0]?.rules ?? {}).toSorted()).toEqual(shadcnRules.toSorted());
  });
});
