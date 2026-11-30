import { runOxlintCases } from "../../../test/oxlint-tester.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules.ts";
import { cases } from "./root-config-without-rules.cases.ts";

runOxlintCases("root-config-without-rules", rootConfigWithoutRules, cases);
