import { plugin as shadcn } from "@shadcn/lint";
import { describe, expect, it } from "vitest";
import { rules } from "../src/rules/index.ts";
import { designSystem as eslintDesignSystem } from "../src/presets/eslint/design-system.ts";
import { maintaining as eslintMaintaining } from "../src/presets/eslint/maintaining.ts";
import { meta as eslintMeta } from "../src/presets/eslint/meta.ts";
import { types as eslintTypes } from "../src/presets/eslint/types.ts";
import { designSystem as oxlintDesignSystem } from "../src/presets/oxlint/design-system.ts";
import { maintaining as oxlintMaintaining } from "../src/presets/oxlint/maintaining.ts";
import { meta as oxlintMeta } from "../src/presets/oxlint/meta.ts";
import { types as oxlintTypes } from "../src/presets/oxlint/types.ts";

const SHADCN_PREFIX = "shadcn/";

describe("intent presets", () => {
  const allRules = Object.keys(rules).map((name) => `tstr/${name}`).toSorted();

  it("enable every tstr rule exactly once in oxlint", () => {
    const enabled = [oxlintTypes, oxlintMaintaining, oxlintMeta].flatMap((preset) => Object.keys(preset.rules ?? {}));
    expect(enabled.toSorted()).toEqual(allRules);
  });

  it("enable every tstr rule exactly once in ESLint", () => {
    const enabled = [eslintTypes, eslintMaintaining, eslintMeta].flatMap((preset) => Object.keys(preset[0]?.rules ?? {}));
    expect(enabled.toSorted()).toEqual(allRules);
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
