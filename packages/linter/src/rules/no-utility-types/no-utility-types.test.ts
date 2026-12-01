import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noUtilityTypes } from "./no-utility-types.ts";

const cases: RuleCasesFor<typeof noUtilityTypes> = {
  valid: [
    "type User = { id: string; name: string };",
    "interface UserPatch { name?: string }",
    "type Ids = Array<string>;",
    { code: "type P = Partial<{ a: 1 }>;", options: [{ banned: ["Omit"] }] },
  ],
  invalid: [
    { code: "type P = Partial<User>;", errors: [{ messageId: "noUtilityType", data: { name: "Partial" } }] },
    { code: "function f(u: Omit<User, 'id'>) {}", errors: [{ messageId: "noUtilityType", data: { name: "Omit" } }] },
    {
      code: "type T = Pick<Readonly<User>, 'id'>;",
      errors: [
        { messageId: "noUtilityType", data: { name: "Pick" } },
        { messageId: "noUtilityType", data: { name: "Readonly" } },
      ],
    },
  ],
};

runRuleCases("no-utility-types", noUtilityTypes, cases);
