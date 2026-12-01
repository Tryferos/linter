import { RuleTester } from "oxlint/plugins-dev";
import { rules } from "../src/rules/index.ts";
import { isOxlintRule, oxlintTesterConfig } from "./oxlint-rule-tester.ts";

export interface CaseResult {
  title: string;
  error: string | null;
}

const [name = ""] = process.argv.slice(2);
const rule = Object.entries(rules).find(([ruleName]) => ruleName === name)?.[1];
if (!isOxlintRule(rule)) throw new TypeError(`Unknown rule: ${name}`);
const { cases } = await import(`../src/rules/${name}/${name}.cases.ts`);

const results: CaseResult[] = [];
const titles: string[] = [];

RuleTester.describe = (title, run) => {
  titles.push(title);
  run();
  titles.pop();
};
RuleTester.it = (title, run) => {
  const fullTitle = [...titles, title].join(" > ");
  try {
    run();
    results.push({ title: fullTitle, error: null });
  } catch (error) {
    results.push({ title: fullTitle, error: error instanceof Error ? error.message : String(error) });
  }
};

new RuleTester(oxlintTesterConfig).run(name, rule, cases);
process.stdout.write(JSON.stringify(results));
