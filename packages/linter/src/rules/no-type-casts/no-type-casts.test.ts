import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noTypeCasts } from "./no-type-casts.ts";

const cases: RuleCasesFor<typeof noTypeCasts> = {
  valid: [
    "const sizes = ['sm', 'lg'] as const;",
    "const sizes = <const>['sm', 'lg'];",
    { code: "const sizes = ['sm', 'lg'] as const;", options: [{ allowConst: true }] },
    "const config = { port: 3000 } satisfies Config;",
    "function isUser(value: unknown): value is User { return typeof value === 'object'; }",
  ],
  invalid: [
    { code: "const user = data as User;", errors: [{ messageId: "noTypeCast", line: 1, column: 14, endLine: 1, endColumn: 26 }] },
    { code: "const user = <User>data;", errors: [{ messageId: "noTypeCast" }] },
    {
      code: "const user = data as unknown as User;",
      errors: [{ messageId: "noTypeCast" }, { messageId: "noTypeCast" }],
    },
    {
      code: "const sizes = ['sm', 'lg'] as const;",
      options: [{ allowConst: false }],
      errors: [{ messageId: "noTypeCast" }],
    },
  ],
};

runRuleCases("no-type-casts", noTypeCasts, cases);
