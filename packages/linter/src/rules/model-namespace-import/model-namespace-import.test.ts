import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { modelNamespaceImport } from "./model-namespace-import.ts";

const source = "@/models/user.model";
const data = { name: "userModel", source };
const importNamespace = { messageId: "importNamespace", data } as const;
const exportNamespace = { messageId: "exportNamespace", data } as const;

const cases: RuleCasesFor<typeof modelNamespaceImport> = {
  valid: [
    "import * as userModel from '@/models/user.model';",
    "import * as userModel from './models/user.model.ts';",
    "import * as blogPostModel from '@/models/blog/blog-post.model';",
    "export * as userModel from '@/models/user.model';",
    "import { isAdult } from '@/lib/user';",
    "import { isAdult } from '@/models/user';",
    "import { isAdult } from '@/view-models/user.model';",
    "import { isAdult } from '@/models/a/b/user.model';",
    "import { userModel } from '@/models';",
    "import { User as Account } from '@/types';",
    "export * from '@/lib/user';",
    "export { isAdult } from '@/lib/user';",
    "export const isAdult = true;",
    "const isAdult = userModel.isAdult(user);",
    "const { name } = user;",
    "import Account from '@/types';",
    "import * as types from '@/types';",
    'export * as "userModel" from "@/models/user.model";',
    "const model = userModel;",
    "const { isAdult } = getUserModel();",
    "for (const { name } of userModels) {}",
  ],
  invalid: [
    { code: "import { isAdult } from '@/models/user.model';", errors: [{ ...importNamespace, ...at(1, 1, 1, 47) }] },
    { code: "import userModel from '@/models/user.model';", errors: [importNamespace] },
    { code: "import userModel, * as rules from '@/models/user.model';", errors: [importNamespace] },
    { code: "import * as user from '@/models/user.model';", errors: [importNamespace] },
    { code: "import '@/models/user.model';", errors: [importNamespace] },
    {
      code: "import { isDraft } from '../models/blog/blog-post.model.ts';",
      errors: [
        { messageId: "importNamespace", data: { name: "blogPostModel", source: "../models/blog/blog-post.model.ts" } },
      ],
    },
    { code: "export { isAdult } from '@/models/user.model';", errors: [{ ...exportNamespace, ...at(1, 1, 1, 47) }] },
    { code: "export * from '@/models/user.model';", errors: [exportNamespace] },
    { code: "export * as user from '@/models/user.model';", errors: [exportNamespace] },
    {
      code: "import { userModel as user } from '@/models';",
      errors: [{ messageId: "keepName", data: { name: "userModel" }, ...at(1, 10, 1, 27) }],
    },
    {
      code: "import { \"userModel\" as user } from '@/models';",
      errors: [{ messageId: "keepName", data: { name: "userModel" } }],
    },
    {
      code: "const { isAdult } = userModel;",
      errors: [{ messageId: "noDestructuring", data: { name: "userModel" }, ...at(1, 7, 1, 30) }],
    },
  ],
};

runRuleCases("model-namespace-import", modelNamespaceImport, cases);
