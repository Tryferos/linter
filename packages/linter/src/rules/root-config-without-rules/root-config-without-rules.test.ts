import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules.ts";
import { cases } from "./root-config-without-rules.cases.ts";

runRuleCases("root-config-without-rules", rootConfigWithoutRules, cases);
