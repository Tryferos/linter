import { runEslintCases } from "../../../test/eslint-tester.ts";
import { noUtilityTypes } from "./no-utility-types.ts";
import { cases } from "./no-utility-types.cases.ts";

runEslintCases("no-utility-types", noUtilityTypes, cases);
