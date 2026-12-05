import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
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
    "const isSame = a === `x${b}`;",
    "const isEmpty = count === 3;",
    { code: "const isMain = branch === 'main';", options: [{ ignore: ["main"] }] },
  ],
  invalid: [
    { code: "const isDraft = article.status === 'draft';", errors: [{ ...nameValue("draft"), ...at(1, 36, 1, 43) }] },
    { code: "if ('draft' !== article.status) {}", errors: [nameValue("draft")] },
    { code: "const isDraft = status == `draft`;", errors: [nameValue("draft")] },
    { code: "const isEmpty = title === '';", options: [{ ignore: [] }], errors: [nameValue("")] },
    { code: "const isSame = 'a' === 'b';", errors: [nameValue("a"), nameValue("b")] },
    { code: "if (status != 'draft') {}", errors: [nameValue("draft")] },
    { code: "if (!flag === 'yes') {}", errors: [nameValue("yes")] },
  ],
};

runRuleCases("no-literal-comparison", noLiteralComparison, cases);
