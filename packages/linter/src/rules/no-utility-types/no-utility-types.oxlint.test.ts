import { runOxlintCases } from "../../../test/oxlint-tester.ts";
import { noUtilityTypes } from "./no-utility-types.ts";
import { cases } from "./no-utility-types.cases.ts";

runOxlintCases("no-utility-types", noUtilityTypes, cases);
