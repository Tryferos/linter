import { runEslintCases } from "../../../test/eslint-tester.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules.ts";
import { cases } from "./root-config-without-rules.cases.ts";

runEslintCases("root-config-without-rules", rootConfigWithoutRules, cases);
