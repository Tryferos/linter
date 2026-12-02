import type { Linter } from "eslint";
import { categoryRules } from "../category-rules.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export const models: Linter.Config[] = [
  {
    name: "tstr/models",
    plugins: { tstr: tstrPlugin },
    rules: categoryRules("models"),
  },
];

export default models;
