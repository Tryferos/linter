import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noEnum } from "./no-enum.ts";

const cases: RuleCasesFor<typeof noEnum> = {
  valid: [
    "const Role = { Admin: 'admin', User: 'user' } as const;",
    "type Role = 'admin' | 'user';",
  ],
  invalid: [
    { code: "enum Role { Admin, User }", errors: [{ messageId: "noEnum", ...at(1, 1, 1, 26) }] },
    {
      code: "const enum Role { Admin = 'admin', 'Super User' = 'super' }",
      output: "const Role = {\n  Admin: 'admin',\n  'Super User': 'super',\n} as const;\ntype Role = (typeof Role)[keyof typeof Role];",
      errors: [{ messageId: "noEnum" }],
    },
    {
      code: "enum Role { Admin = 'admin' }\nconst role: Role = Role.Admin;",
      output: "const Role = {\n  Admin: 'admin',\n} as const;\ntype Role = (typeof Role)[keyof typeof Role];\nconst role: Role = Role.Admin;",
      errors: [{ messageId: "noEnum" }],
    },
    { code: "enum Role { Admin = 'admin' }\ntype Boss = Role.Admin;", output: null, errors: [{ messageId: "noEnum" }] },
    { code: "enum Role { Admin = 'admin', User = 2 }", output: null, errors: [{ messageId: "noEnum" }] },
    { code: "enum Role { Admin = 'admin', User = getRole() }", output: null, errors: [{ messageId: "noEnum" }] },
    { code: "enum Role { /* boss */ Admin = 'admin' }", output: null, errors: [{ messageId: "noEnum" }] },
    { code: "declare enum Role { Admin = 'admin' }", output: null, errors: [{ messageId: "noEnum" }] },
    { code: "export enum Role { Admin = 'admin' }", errors: [{ messageId: "noEnum" }] },
    { code: "declare enum Role { Admin }", errors: [{ messageId: "noEnum" }] },
  ],
};

runRuleCases("no-enum", noEnum, cases);
