import type { OxlintConfig } from "oxlint";
import { magicNumberOptions } from "../magic-number-options.ts";

export const namedValues: OxlintConfig = {
  rules: { "no-magic-numbers": ["error", magicNumberOptions] },
};

export default namedValues;
