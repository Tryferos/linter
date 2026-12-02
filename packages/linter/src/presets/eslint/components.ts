import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const components: Linter.Config[] = [
  {
    name: "tstr/components",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("components"),
  },
];

export default components;
