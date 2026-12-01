import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const types: Linter.Config[] = [
  {
    name: "tstr/types",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("types"),
  },
];

export default types;
