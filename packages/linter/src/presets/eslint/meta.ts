import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const meta: Linter.Config[] = [
  {
    name: "tstr/meta",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("meta"),
  },
];

export default meta;
