import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { cognitiveComplexity } from "./cognitive-complexity.ts";

function tooComplex(complexity: number, max = 0) {
  return { messageId: "tooComplex", data: { complexity: String(complexity), max: String(max) } } as const;
}

const zero = [{ max: 0 }] as [{ max: number }];
const one = [{ max: 1 }] as [{ max: number }];

const switchMachine = `function next(state, event) {
  switch (state) {
    case "idle": if (event === "a") return 1; return 0;
    case "busy": if (event === "b") return 2; if (event === "c") return 3; return 0;
    case "done": if (event === "d") return 4; if (event === "e") return 5; return 0;
    default: if (event === "f") return 6; if (event === "g") return 7; if (event === "h") return 8; return 0;
  }
}`;

const cases: RuleCasesFor<typeof cognitiveComplexity> = {
  valid: [
    "function f() { return 1; }",
    switchMachine,
    { code: "function f(a) { if (a) {} }", options: one },
    { code: "function f(a) { return a || b || c; }", options: zero },
    { filename: "f.tsx", code: "function f(a) { return <div>{a && b && <span />}</div>; }", options: zero },
    { code: "function f(a) { return a ?? b; }", options: zero },
    { code: "function f() { for (;;) { continue; } }", options: one },
    { code: "function f() { while (a) { break; } }", options: one },
    { code: "if (a) { if (b) { if (c) {} } }", options: zero },
    { code: "function f(a) { const g = () => { if (a) {} }; }", options: one },
    { code: "function f(a) { return a ? () => { if (b) {} } : null; }", options: one },
    { code: "function f(a) { switch (a) { case 1: if (b) {} } }", options: [{ max: 2 }] },
    { code: "class A { m() { return 1; } }", options: zero },
    { code: "function f(a) { g(a ? 1 : 2); }", options: one },
  ],
  invalid: [
    { code: "function f(a) { if (a) {} }", options: zero, errors: [{ ...tooComplex(1), ...at(1, 10, 1, 11) }] },
    { code: "function f(a) { if (a) { if (b) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { if (a) {} else if (b) {} else {} }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { if (a) {} else { if (b) {} } }", options: [{ max: 3 }], errors: [tooComplex(4, 3)] },
    { code: "function f(a) { if (a) {} else if (b) { if (c) {} } }", options: [{ max: 3 }], errors: [tooComplex(4, 3)] },
    { code: "function f(a) { if (a) b(); else if (c) { if (d) {} } }", options: [{ max: 3 }], errors: [tooComplex(4, 3)] },
    { code: "function f(a) { for (;;) { if (a) {} else if (b) {} } }", options: [{ max: 3 }], errors: [tooComplex(4, 3)] },
    { code: "function f(a) { if (a) { if (b) {} } else if (c) {} }", options: [{ max: 3 }], errors: [tooComplex(4, 3)] },
    { code: "function f(a) { if (a) if (b) {} }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { return a && b && c || d; }", options: zero, errors: [tooComplex(1)] },
    {
      code: "function f(a) { const g = () => { if (b) {} }; if (a) { if (c) {} } }",
      options: [{ max: 2 }],
      errors: [tooComplex(3, 2)],
    },
    { code: "function f(a) { for (;;) { if (a) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { for (const b in a) { if (b) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { for (const b of a) { if (b) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { while (a) { if (a) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { do { if (a) {} } while (a); }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { for (a ? 1 : 2;;) {} }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { while (a ? 1 : 2) {} }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { try {} catch { if (a) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { try { if (a) {} } catch {} }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { try {} catch (e) {} finally { if (a) {} } }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { return a ? (b ? 1 : 2) : 3; }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { return a ? 1 : (b ? 1 : 2); }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { return (b ? 1 : 2) ? 1 : 3; }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { if (b ? 1 : 2) {} }", options: [{ max: 1 }], errors: [tooComplex(2, 1)] },
    { code: "function f(a) { switch (a) { case 1: if (b) {} } }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { if (a) { switch (a) {} } }", options: [{ max: 2 }], errors: [tooComplex(3, 2)] },
    { code: "function f(a) { a: for (;;) { break a; } }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { a: for (;;) { continue a; } }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { return a && b && c; }", options: zero, errors: [tooComplex(1)] },
    { code: "function f(a) { return a && b || c && d; }", options: one, errors: [tooComplex(2, 1)] },
    { code: "function f(a) { return a || b && c; }", options: zero, errors: [tooComplex(1)] },
    { filename: "f.tsx", code: "function f(a) { return <div>{a && (b || c)}</div>; }", options: zero, errors: [tooComplex(1)] },
    { filename: "f.tsx", code: "function f(a) { return <div>{a && (b ? 1 : 2)}</div>; }", options: one, errors: [tooComplex(2, 1)] },
    { filename: "f.tsx", code: "function f(a) { return <div>{(a ? 1 : 2) && b}</div>; }", options: one, errors: [tooComplex(2, 1)] },
    { filename: "f.tsx", code: "function f(a) { return <div title={(a && b) + 1} />; }", options: zero, errors: [tooComplex(1)] },
    {
      code: "const f = (a) => { if (a) {} };",
      options: zero,
      errors: [{ ...tooComplex(1), ...at(1, 11, 1, 31) }],
    },
    { code: "const o = { m() { if (a) {} } };", options: zero, errors: [{ ...tooComplex(1), ...at(1, 13, 1, 14) }] },
    { code: "class A { m() { if (a) {} } }", options: zero, errors: [{ ...tooComplex(1), ...at(1, 11, 1, 12) }] },
    { code: "const f = function () { if (a) {} };", options: zero, errors: [{ ...tooComplex(1), ...at(1, 11, 1, 36) }] },
    { code: "f(function () { if (a) {} });", options: zero, errors: [tooComplex(1)] },
    {
      code: "function f(a) { if (a) {} return () => { if (b) { if (c) {} } }; }",
      options: [{ max: 2 }],
      errors: [tooComplex(3, 2)],
    },
    {
      code: `${switchMachine.replace('case "idle": if', 'case "idle": if (event) { if (a) {} } if')}`,
      errors: [tooComplex(12, 10)],
    },
  ],
};

runRuleCases("cognitive-complexity", cognitiveComplexity, cases);
