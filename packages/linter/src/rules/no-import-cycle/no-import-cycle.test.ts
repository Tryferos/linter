import { join } from "node:path";
import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noImportCycle } from "./no-import-cycle.ts";

const sourceRoot = join(import.meta.dirname, "../../../fixtures/cycles/src");
const options: [{ sourceRoot: string }] = [{ sourceRoot }];

function file(path: string): string {
  return join(sourceRoot, path);
}

function cycle(...files: string[]) {
  return { messageId: "noImportCycle", data: { cycle: files.join(" → ") } } as const;
}

const cases: RuleCasesFor<typeof noImportCycle> = {
  valid: [
    "export const total = 1;",
    { filename: file("lib/a.ts"), code: 'import { circle } from "./circle";', options },
    { filename: file("lib/a.ts"), code: 'import type { B } from "./b";', options },
    { filename: file("lib/a.ts"), code: 'import { type B } from "./b";', options },
    { filename: file("lib/a.ts"), code: 'import { type B, type C } from "./b";', options },
    { filename: file("lib/a.ts"), code: 'export type { B } from "./b";', options },
    { filename: file("lib/a.ts"), code: 'export { type B } from "./b";', options },
    { filename: file("lib/a.ts"), code: 'export type * from "./b";', options },
    { filename: file("lib/a.ts"), code: "export const a = 1;", options },
    { filename: file("lib/a.ts"), code: 'const b = import("./b");', options },
    { filename: file("lib/circle.ts"), code: 'import { describe } from "./shape";', options },
    { filename: file("lib/chart.ts"), code: 'import { load } from "./lazy";', options },
    { filename: file("lib/lazy.ts"), code: 'export const load = () => import("./chart");', options },
    { filename: file("hooks/useCart.ts"), code: 'import "@/lib/money"; import { x } from "./missing"; import "react";', options },
    { filename: file("lib/new.ts"), code: 'import { a } from "./a";', options },
    { filename: file("lib/a.test.ts"), code: 'import { a } from "./a";', options },
    { filename: file("lib/a.ts"), code: 'import { b } from "./b";', options: [{ sourceRoot: join(sourceRoot, "features") }] },
    { filename: file("lib/money.ts"), code: 'import { total } from "../features/cart";', options: [{ sourceRoot, aliases: { "~/": sourceRoot } }] },
  ],
  invalid: [
    {
      filename: file("lib/a.ts"),
      code: 'import { b } from "./b";',
      options,
      errors: [{ ...cycle("lib/a.ts", "lib/b.ts", "lib/c.ts", "lib/a.ts"), ...at(1, 1, 1, 25) }],
    },
    { filename: file("lib/a.ts"), code: 'import { type B, b } from "./b";', options, errors: [cycle("lib/a.ts", "lib/b.ts", "lib/c.ts", "lib/a.ts")] },
    { filename: file("lib/a.ts"), code: 'import * as b from "./b.ts";', options, errors: [cycle("lib/a.ts", "lib/b.ts", "lib/c.ts", "lib/a.ts")] },
    { filename: file("lib/a.ts"), code: 'import "./b";', options, errors: [cycle("lib/a.ts", "lib/b.ts", "lib/c.ts", "lib/a.ts")] },
    { filename: file("lib/a.ts"), code: 'export { b } from "./b";', options, errors: [cycle("lib/a.ts", "lib/b.ts", "lib/c.ts", "lib/a.ts")] },
    { filename: file("lib/a.ts"), code: 'export * from "./b";', options, errors: [cycle("lib/a.ts", "lib/b.ts", "lib/c.ts", "lib/a.ts")] },
    { filename: file("lib/a.ts"), code: 'import { c } from "./c";', options, errors: [cycle("lib/a.ts", "lib/c.ts", "lib/a.ts")] },
    { filename: file("lib/c.ts"), code: 'import { a } from "./a";', options, errors: [cycle("lib/c.ts", "lib/a.ts", "lib/b.ts", "lib/c.ts")] },
    {
      filename: file("lib/money.ts"),
      code: 'import { total } from "../features/cart";',
      options,
      errors: [cycle("lib/money.ts", "features/cart/index.ts", "features/cart/total.ts", "lib/money.ts")],
    },
    {
      filename: file("features/cart/total.ts"),
      code: 'import { format } from "~/lib/money";',
      options: [{ sourceRoot, aliases: { "~/": sourceRoot } }],
      errors: [cycle("features/cart/total.ts", "lib/money.ts", "features/cart/index.ts", "features/cart/total.ts")],
    },
  ],
};

runRuleCases("no-import-cycle", noImportCycle, cases);
