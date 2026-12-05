import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noLiteralComparison } from "./no-literal-comparison.ts";

function nameValue(value: string) {
  return { messageId: "nameValue", data: { value } } as const;
}

const cases: RuleCasesFor<typeof noLiteralComparison> = {
  valid: [
    "const isDraft = article.status === statuses.draft;",
    "const isEmpty = title === '';",
    "const isText = typeof value === 'string';",
    "const isText = 'string' !== typeof value;",
    "const label = 'draft' + suffix;",
    "const isLong = title.length > 3;",
    "const isSame = a === `${b}`;",
    { code: "const isMain = branch === 'main';", options: [{ ignore: ["main"] }] },
  ],
  invalid: [
    { code: "const isDraft = article.status === 'draft';", errors: [nameValue("draft")] },
    { code: "if ('draft' !== article.status) {}", errors: [nameValue("draft")] },
    { code: "const isDraft = status == `draft`;", errors: [nameValue("draft")] },
    { code: "const isEmpty = title === '';", options: [{ ignore: [] }], errors: [nameValue("")] },
    { code: "const isSame = 'a' === 'b';", errors: [nameValue("a"), nameValue("b")] },
  ],
};

runRuleCases("no-literal-comparison", noLiteralComparison, cases);
