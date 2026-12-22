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
      output: "function f(a) { if (a) { return 1; } return 2; }",
      errors: [{ ...error("return"), ...at(1, 43, 1, 56) }],
    },
    {
      code: "function f(a) { if (a) { throw new Error(); } else { load(); } }",
      output: "function f(a) { if (a) { throw new Error(); } load(); }",
      errors: [error("throw")],
    },
    {
      code: "for (const a of b) { if (a) { continue; } else { load(); } }",
      output: "for (const a of b) { if (a) { continue; } load(); }",
      errors: [error("continue")],
    },
    {
      code: "for (const a of b) { if (a) { break; } else { load(); } }",
      output: "for (const a of b) { if (a) { break; } load(); }",
      errors: [error("break")],
    },
    {
      code: "function f(a) { if (a) return 1; else load(); }",
      output: "function f(a) { if (a) return 1; load(); }",
      errors: [error("return")],
    },
    {
      code: "function f(a) { if (a) { return 1; } else if (b) { load(); } }",
      output: "function f(a) { if (a) { return 1; } if (b) { load(); } }",
      errors: [error("return")],
    },
    {
      code: "function f(a, b) { if (a) { return 1; } else if (b) { return 2; } else { const c = 3; return c; } }",
      output: "function f(a, b) { if (a) { return 1; } if (b) { return 2; } else { const c = 3; return c; } }",
      errors: [error("return"), error("return")],
    },
    {
      code: "if (a) { throw a; } else { load(); }",
      output: "if (a) { throw a; } load();",
      errors: [error("throw")],
    },
    { code: "function f(a) { if (a) { return 1; } else { const b = 2; return b; } }", output: null, errors: [error("return")] },
    { code: "function f(a) { if (a) { return 1; } /* why */ else { return 2; } }", output: null, errors: [error("return")] },
    { code: "function f(a) { if (a) { return 1; } else /* why */ { return 2; } }", output: null, errors: [error("return")] },
    { code: "function f(a) { if (a) { return 1; } else { /* why */ return 2; } }", output: null, errors: [error("return")] },
    { code: "function f(a) { while (a) if (a) { return 1; } else { return 2; } }", output: null, errors: [error("return")] },
  ],
};

runRuleCases("no-else-after-guard", noElseAfterGuard, cases);
