import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noElseAfterGuard } from "./no-else-after-guard.ts";

function error(exit: string) {
  return { messageId: "noElseAfterGuard", data: { exit } } as const;
}

const cases: RuleCasesFor<typeof noElseAfterGuard> = {
  valid: [
    "function f(a) { if (a) { return 1; } return 2; }",
    "function f(a) { if (a) { save(); } else { load(); } }",
    "function f(a) { if (a) { return; save(); } else { load(); } }",
    "function f(a) { if (a) {} else { load(); } }",
    "function f(a) { if (a) save(); else load(); }",
    "function f(a) { if (a) { return 1; } }",
    "for (const a of b) { if (a) { if (c) { continue; } } else { load(); } }",
  ],
  invalid: [
    {
      code: "function f(a) { if (a) { return 1; } else { return 2; } }",
      errors: [{ ...error("return"), ...at(1, 43, 1, 56) }],
    },
    { code: "function f(a) { if (a) { throw new Error(); } else { load(); } }", errors: [error("throw")] },
    { code: "for (const a of b) { if (a) { continue; } else { load(); } }", errors: [error("continue")] },
    { code: "for (const a of b) { if (a) { break; } else { load(); } }", errors: [error("break")] },
    { code: "function f(a) { if (a) return 1; else load(); }", errors: [error("return")] },
    { code: "function f(a) { if (a) { return 1; } else if (b) { load(); } }", errors: [error("return")] },
    {
      code: "function f(a, b) { if (a) { return 1; } else if (b) { return 2; } else { return 3; } }",
      errors: [error("return"), error("return")],
    },
  ],
};

runRuleCases("no-else-after-guard", noElseAfterGuard, cases);
