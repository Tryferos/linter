import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noUtilityTypes } from "./no-utility-types.ts";

const utilityType = (name: string) => ({ messageId: "noUtilityType", data: { name } }) as const;

const cases: RuleCasesFor<typeof noUtilityTypes> = {
  valid: [
    "type User = { id: string; name: string };",
    "interface UserPatch { name?: string }",
    "type Ids = Array<string>;",
    "type T = Types.Omit<User, 'id'>;",
    "type T = Partial<Pick<Readonly<Required<Record<string, User>>>, 'id'>>;",
    { code: "type T = Omit<User, 'id'>;", options: [{ banned: ["Partial"] }] },
  ],
  invalid: [
    { code: "function f(u: Omit<User, 'id'>) {}", errors: [{ ...utilityType("Omit"), ...at(1, 15, 1, 31) }] },
    { code: "type T = Exclude<Extract<Role, 'a' | 'b'>, 'a'>;", errors: [utilityType("Exclude"), utilityType("Extract")] },
    { code: "type T = Partial<User>;", options: [{ banned: ["Partial"] }], errors: [utilityType("Partial")] },
  ],
};

runRuleCases("no-utility-types", noUtilityTypes, cases);
