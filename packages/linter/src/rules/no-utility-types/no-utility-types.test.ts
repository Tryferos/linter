import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noUtilityTypes } from "./no-utility-types.ts";

const utilityType = (name: string) => ({ messageId: "noUtilityType", data: { name } }) as const;

const cases: RuleCasesFor<typeof noUtilityTypes> = {
  valid: [
    "type User = { id: string; name: string };",
    "interface UserPatch { name?: string }",
    "type Ids = Array<string>;",
    "type P = Types.Partial<User>;",
    { code: "type P = Partial<{ a: 1 }>;", options: [{ banned: ["Omit"] }] },
  ],
  invalid: [
    { code: "type P = Partial<User>;", errors: [{ ...utilityType("Partial"), line: 1, column: 10, endLine: 1, endColumn: 23 }] },
    { code: "function f(u: Omit<User, 'id'>) {}", errors: [utilityType("Omit")] },
    { code: "type T = Pick<Readonly<User>, 'id'>;", errors: [utilityType("Pick"), utilityType("Readonly")] },
    { code: "type T = Required<User>;", errors: [utilityType("Required")] },
    { code: "type T = Record<string, User>;", errors: [utilityType("Record")] },
    { code: "type T = Exclude<Role, 'admin'>;", errors: [utilityType("Exclude")] },
    { code: "type T = Extract<Role, 'admin'>;", errors: [utilityType("Extract")] },
    { code: "type T = Mutable<User>;", options: [{ banned: ["Mutable"] }], errors: [utilityType("Mutable")] },
  ],
};

runRuleCases("no-utility-types", noUtilityTypes, cases);
