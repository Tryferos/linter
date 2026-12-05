import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noModelClasses } from "./no-model-classes.ts";

const error = { messageId: "noModelClass" } as const;

const cases: RuleCasesFor<typeof noModelClasses> = {
  valid: [
    { filename: "src/models/user.model.ts", code: "export const isAdult = (user: User) => user.age >= 18;" },
    { filename: "src/models/user.ts", code: "class User {}" },
    { filename: "src/lib/user.model.ts", code: "class User {}" },
    { filename: "src/view-models/user.model.ts", code: "class User {}" },
    { filename: "src/models/a/b/user.model.ts", code: "class User {}" },
  ],
  invalid: [
    {
      filename: "src/models/user.model.ts",
      code: "export class User {}",
      errors: [{ ...error, line: 1, column: 8, endLine: 1, endColumn: 21 }],
    },
    { filename: "src/models/user.model.ts", code: "export const User = class {};", errors: [error] },
    { filename: "src/models/blog/blog-post.model.ts", code: "class BlogPost {}", errors: [error] },
    { filename: "models/user.model.ts", code: "class User {}", errors: [error] },
    { filename: "src\\models\\user.model.ts", code: "class User {}", errors: [error] },
  ],
};

runRuleCases("no-model-classes", noModelClasses, cases);
