import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const structure: Linter.Config[] = [
  {
    name: "tstr/structure",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("structure"),
  },
];

export default structure;
