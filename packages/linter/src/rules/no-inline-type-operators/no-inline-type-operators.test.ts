import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noInlineTypeOperators } from "./no-inline-type-operators.ts";

const filename = "src/components/Card.tsx";
const error = { messageId: "inlineTypeOperator" } as const;
const conditional = "type Item<T> = T extends unknown[] ? T[number] : T;";
const mapped = "type Flags<T> = { [Key in keyof T]: boolean };";

const cases: RuleCasesFor<typeof noInlineTypeOperators> = {
  valid: [
    { filename, code: "type Props = { title: string; size: 'small' | 'large' };" },
    { filename, code: "type Props = Pick<User, 'name'>;" },
    { filename, code: "type Labels = { [key: string]: string };" },
    { filename: "src/types/item.types.ts", code: conditional },
    { filename: "src/components/card.types.ts", code: mapped },
    { filename: "src/shared-components/Card.tsx", code: mapped },
    { filename, code: conditional, options: [{ componentFolders: ["views"] }] },
    { filename: "src/components/ui/button.tsx", code: mapped },
    { filename: "src/components/ui/button.tsx", code: mapped, options: [{ componentFolders: ["components"] }] },
    { filename: "src/components/legacy/button.tsx", code: mapped, options: [{ ignoredFolders: ["components/legacy"] }] },
  ],
  invalid: [
    {
      filename: "src/components/ui/button.tsx",
      code: mapped,
      options: [{ ignoredFolders: [] }],
      errors: [error],
    },
    { filename, code: conditional, errors: [error] },
    { filename, code: mapped, errors: [{ ...error, ...at(1, 17, 1, 46) }] },
    { filename, code: "type Flags<T> = { [Key in keyof T]: T[Key] extends string ? true : false };", errors: [error, error] },
    { filename: "src\\components\\Card.tsx", code: mapped, errors: [error] },
    { filename: "src/views/Card.tsx", code: mapped, options: [{ componentFolders: ["views"] }], errors: [error] },
  ],
};

runRuleCases("no-inline-type-operators", noInlineTypeOperators, cases);
