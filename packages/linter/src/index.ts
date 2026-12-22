import { rules } from "./rules/index.ts";

/** What oxlint and ESLint need of a rule, without the types of a package that projects may not have installed. */
export interface PublicRule {
  name: string;
  meta: object;
  create(context: never): object;
}

export interface TstrPlugin {
  meta: { name: string; version: string };
  rules: Record<string, PublicRule>;
}

export const plugin: TstrPlugin = {
  meta: { name: "tstr", version: "0.0.0" },
  rules,
};

export default plugin;
