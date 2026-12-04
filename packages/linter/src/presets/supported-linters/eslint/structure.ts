import type { Linter } from "eslint";
import { type StructureOptions, structureRules } from "../../categories/structure.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { StructureOptions };

export function structure(options?: StructureOptions): Linter.Config[] {
  return [
    {
      name: "tstr/structure",
      plugins: { tstr: tstrPlugin },
      rules: structureRules(options),
    },
  ];
}

export default structure;
