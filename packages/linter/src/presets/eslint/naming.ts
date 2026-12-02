import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const naming: Linter.Config[] = [
  {
    name: "tstr/naming",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("naming"),
  },
];

export default naming;
