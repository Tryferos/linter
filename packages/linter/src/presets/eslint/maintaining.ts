import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const maintaining: Linter.Config[] = [
  {
    name: "tstr/maintaining",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("maintaining"),
  },
];

export default maintaining;
