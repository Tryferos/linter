import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noAnonymousDefaultExport } from "./no-anonymous-default-export.ts";

const cases: RuleCasesFor<typeof noAnonymousDefaultExport> = {
  valid: [
    "export default function Page() {}",
    "export default class Store {}",
    "const config = {}; export default config;",
    "export default defineConfig({});",
    "export default (value as Config);",
    "export { format as default };",
    "export function named() {}",
    { code: "export default [];", options: [{ allowArray: true }] },
    { code: "export default () => null;", options: [{ allowArrowFunction: true }] },
    { code: "export default class {}", options: [{ allowAnonymousClass: true }] },
    { code: "export default function () {}", options: [{ allowAnonymousFunction: true }] },
    { code: "export default 1;", options: [{ allowLiteral: true }] },
    { code: "export default `a`;", options: [{ allowLiteral: true }] },
    { code: "export default new Store();", options: [{ allowNew: true }] },
    { code: "export default {};", options: [{ allowObject: true }] },
    { code: "export default defineConfig({});", options: [{ allowCallExpression: true }] },
  ],
  invalid: [
    { code: "export default [];", errors: [{ messageId: "array", ...at(1, 1, 1, 19) }] },
    { code: "export default [];", options: [{ allowArray: false, allowObject: true }], errors: [{ messageId: "array", ...at(1, 1, 1, 19) }] },
    { code: "export default () => null;", options: [{ allowArrowFunction: false }], errors: [{ messageId: "arrowFunction", ...at(1, 1, 1, 27) }] },
    { code: "export default f();", options: [{ allowCallExpression: false }], errors: [{ messageId: "callExpression", ...at(1, 1, 1, 20) }] },
    { code: "export default class {}", options: [{ allowAnonymousClass: false }], errors: [{ messageId: "anonymousClass", ...at(1, 1, 1, 24) }] },
    { code: "export default function () {}", options: [{ allowAnonymousFunction: false }], errors: [{ messageId: "anonymousFunction", ...at(1, 1, 1, 30) }] },
    { code: "export default 1;", options: [{ allowLiteral: false }], errors: [{ messageId: "literal", ...at(1, 1, 1, 18) }] },
    { code: "export default () => null;", errors: [{ messageId: "arrowFunction" }] },
    { code: "export default class {}", errors: [{ messageId: "anonymousClass" }] },
    { code: "export default function () {}", errors: [{ messageId: "anonymousFunction" }] },
    { code: "export default 1;", errors: [{ messageId: "literal" }] },
    { code: "export default new Store();", errors: [{ messageId: "instance" }] },
    { code: "export default `a`;", errors: [{ messageId: "literal" }] },
    { code: "export default {};", errors: [{ messageId: "object", ...at(1, 1, 1, 19) }] },
    { code: "export default new Store();", options: [{ allowNew: false }], errors: [{ messageId: "instance", ...at(1, 1, 1, 28) }] },
  ],
};

runRuleCases("no-anonymous-default-export", noAnonymousDefaultExport, cases);
