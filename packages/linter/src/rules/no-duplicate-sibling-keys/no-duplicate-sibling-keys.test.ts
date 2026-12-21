import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noDuplicateSiblingKeys } from "./no-duplicate-sibling-keys.ts";

const filename = "file.tsx";
const duplicateKey = (element: string, sibling: string) =>
  ({ messageId: "duplicateKey", data: { element, sibling } }) as const;
const error = duplicateKey("B", "A");

const cases: RuleCasesFor<typeof noDuplicateSiblingKeys> = {
  valid: [
    "<div><A key={x} /><B key={y} /></div>;",
    '<div><A key="x" /><B key="y" /></div>;',
    "<div><A key={x} /><B /></div>;",
    "<div><A /><B /></div>;",
    "<div><A key /><B key /></div>;",
    "<div><A id={x} /><B id={x} /></div>;",
    "<div><A {...x} /><B {...x} /></div>;",
    '<div><A key="x" /><B key={x} /></div>;',
    "<div>{isA ? <A key={x} /> : <B key={x} />}</div>;",
    "<div><A key={x}><B key={x} /></A></div>;",
    "<div><A key={x} /><><B key={x} /></></div>;",
    "<div>{as.map((x) => <A key={x} />)}{bs.map((x) => <B key={x} />)}</div>;",
    "<div>text{value}</div>;",
  ].map((code) => ({ code, filename })),
  invalid: [
    { code: "<div><A key={x} /><B key={x} /></div>;", errors: [{ ...error, ...at(1, 27, 1, 28) }] },
    { code: "<><A key={x} /><B key={x} /></>;", errors: [error] },
    { code: "<div><A key={x} />{isB && <B key={x} />}</div>;", errors: [error] },
    { code: "<div><A key={x} />{isC ? <C key={y} /> : <B key={x} />}</div>;", errors: [error] },
    { code: "<div>{isA && <A key={x} />}<p />{isB && <B key={x} />}</div>;", errors: [error] },
    { code: `<div><A key="x" /><B key={'x'} /></div>;`, errors: [error] },
    { code: '<div><A key="1" /><B key={1} /></div>;', errors: [error] },
    { code: "<div><A key={1} /><B key={1} /></div>;", errors: [error] },
    { code: "<div><A key={`${x}-a`} /><B key={`${x}-a`} /></div>;", errors: [error] },
    {
      code: "<svg><m.g key={x} /><B key={x} /></svg>;",
      errors: [duplicateKey("B", "m.g")],
    },
    {
      code: "<div><A key={x} /><B key={x} /><C key={x} /></div>;",
      errors: [error, duplicateKey("C", "B")],
    },
  ].map((testCase) => ({ ...testCase, filename })),
};

runRuleCases("no-duplicate-sibling-keys", noDuplicateSiblingKeys, cases);
