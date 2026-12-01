import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { noUtilityTypes } from "./no-utility-types.ts";
import { cases } from "./no-utility-types.cases.ts";

runRuleCases("no-utility-types", noUtilityTypes, cases);
