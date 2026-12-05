import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noEnum } from "./no-enum.ts";

const cases: RuleCasesFor<typeof noEnum> = {
  valid: [
    "const Role = { Admin: 'admin', User: 'user' } as const;",
    "type Role = 'admin' | 'user';",
  ],
  invalid: [
    { code: "enum Role { Admin, User }", errors: [{ messageId: "noEnum", line: 1, column: 1, endLine: 1, endColumn: 26 }] },
    { code: "const enum Role { Admin = 'admin' }", errors: [{ messageId: "noEnum" }] },
    { code: "export enum Role { Admin = 'admin' }", errors: [{ messageId: "noEnum" }] },
    { code: "declare enum Role { Admin }", errors: [{ messageId: "noEnum" }] },
  ],
};

runRuleCases("no-enum", noEnum, cases);
