import { describe, expect, it } from "vitest";
import { rules } from "../src/rules/index.ts";
import { tstr as eslintTstr } from "../src/presets/eslint/tstr.ts";
import { tstr as oxlintTstr } from "../src/presets/oxlint/tstr.ts";

describe("tstr preset", () => {
  const expected = Object.keys(rules).map((name) => `tstr/${name}`);

  it("enables every tstr rule in oxlint", () => {
    expect(Object.keys(oxlintTstr.rules ?? {})).toEqual(expected);
  });

  it("enables every tstr rule in ESLint", () => {
    expect(Object.keys(eslintTstr[0]?.rules ?? {})).toEqual(expected);
  });
});
