import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noSideEffectImports } from "./no-side-effect-imports.ts";

function bindName(source: string) {
  return { messageId: "bindName", data: { source } } as const;
}

const cases: RuleCasesFor<typeof noSideEffectImports> = {
  valid: [
    'import { setup } from "./setup";',
    'import setup from "./setup";',
    'import * as setup from "./setup";',
    'import "./globals.css";',
    'import "katex/dist/katex.min.css";',
    'import type {} from "./types";',
    'import "server-only";',
    'import "client-only";',
    { code: 'import "server-only";', options: [{ allow: ["server-only", "**/*.css"] }] },
    { code: 'import "./polyfills/array";', options: [{ allow: ["./polyfills/**"] }] },
    { code: 'import "./theme.scss";', options: [{ allow: ["**/*.{css,scss}"] }] },
  ],
  invalid: [
    { code: 'import "./setup";', errors: [{ ...bindName("./setup"), ...at(1, 1, 1, 18) }] },
    { code: 'import "tw-animate-css";', errors: [bindName("tw-animate-css")] },
    { code: 'import {} from "./setup";', errors: [bindName("./setup")] },
    { code: 'import "./globals.css";', options: [{ allow: ["server-only"] }], errors: [bindName("./globals.css")] },
    { code: 'import "./theme.scss";', errors: [bindName("./theme.scss")] },
  ],
};

runRuleCases("no-side-effect-imports", noSideEffectImports, cases);
