import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { type KindFileNamesOptions, kindFileNames } from "./kind-file-names.ts";

const code = "export const value = 1;";
const kindFiles = {
  models: ["{kebab-case}.model.ts"],
  hooks: ["use-{kebab-case}.{ts,tsx}"],
  components: ["{PascalCase}.tsx", "{PascalCase}.shared.tsx", "{folder-name}.tsx"],
  utils: ["{camelCase}.ts"],
  data: ["*.data.ts"],
};
const options: [KindFileNamesOptions] = [{ kindFiles }];
const components = "`{PascalCase}.tsx`, `{PascalCase}.shared.tsx`, `{folder-name}.tsx`";

function fileName(file: string, kind: string, patterns: string) {
  return { messageId: "fileName", data: { file, kind, patterns } } as const;
}

const cases: RuleCasesFor<typeof kindFileNames> = {
  valid: [
    { filename: "src/models/Whatever.ts", code },
    { filename: "src/models/user-profile.model.ts", code, options: [{ kindFiles }] },
    { filename: "src/features/home/hooks/use-feed.tsx", code, options: [{ kindFiles }] },
    { filename: "src/features/home/components/FeedCard.tsx", code, options: [{ kindFiles }] },
    { filename: "src/features/home/components/feed/FeedCard.tsx", code, options: [{ kindFiles }] },
    { filename: "src/features/home/components/Badge.shared.tsx", code, options: [{ kindFiles }] },
    { filename: "src/features/home/components/home.tab/home.tab.tsx", code, options: [{ kindFiles }] },
    { filename: "src/utils/formatDate.ts", code, options: [{ kindFiles }] },
    { filename: "src/data/anything-here.data.ts", code, options: [{ kindFiles }] },
    { filename: "src/lib/whatever_File.ts", code, options: [{ kindFiles }] },
    { filename: "src/constructor/whatever_File.ts", code, options: [{ kindFiles }] },
    { filename: "src/models/components/FeedCard.tsx", code, options: [{ kindFiles }] },
    { filename: "src/components/ui/button.tsx", code, options: [{ kindFiles }] },
    { filename: "src/components/legacy/old_card.tsx", code, options: [{ kindFiles, ignoredFolders: ["components/legacy"] }] },
    { filename: "src/models/User.test.ts", code, options: [{ kindFiles }] },
    { filename: "src/models/User.ts", code, options: [{ kindFiles, sourceRoot: "app" }] },
  ],
  invalid: [
    {
      filename: "src/models/UserProfile.ts",
      code,
      options,
      errors: [{ ...fileName("UserProfile.ts", "models", "`{kebab-case}.model.ts`"), ...at(1, 1, 1, 24) }],
    },
    {
      filename: "src/models/user_model.ts",
      code,
      options,
      errors: [fileName("user_model.ts", "models", "`{kebab-case}.model.ts`")],
    },
    {
      filename: "src/models/user.model.tsx",
      code,
      options,
      errors: [fileName("user.model.tsx", "models", "`{kebab-case}.model.ts`")],
    },
    {
      filename: "src/models/_user.model.ts",
      code,
      options,
      errors: [fileName("_user.model.ts", "models", "`{kebab-case}.model.ts`")],
    },
    {
      filename: "src/features/home/hooks/useFeed.ts",
      code,
      options,
      errors: [fileName("useFeed.ts", "hooks", "`use-{kebab-case}.{ts,tsx}`")],
    },
    {
      filename: "src/features/home/hooks/use-feed.js",
      code,
      options,
      errors: [fileName("use-feed.js", "hooks", "`use-{kebab-case}.{ts,tsx}`")],
    },
    {
      filename: "src/features/home/components/feed-card.tsx",
      code,
      options,
      errors: [fileName("feed-card.tsx", "components", components)],
    },
    {
      filename: "src/features/home/components/home.tab/other.tab.tsx",
      code,
      options,
      errors: [fileName("other.tab.tsx", "components", components)],
    },
    {
      filename: "src/utils/FormatDate.ts",
      code,
      options,
      errors: [fileName("FormatDate.ts", "utils", "`{camelCase}.ts`")],
    },
    {
      filename: "src/data/limits.json.ts",
      code,
      options,
      errors: [fileName("limits.json.ts", "data", "`*.data.ts`")],
    },
    {
      filename: "src/components/ui/button.tsx",
      code,
      options: [{ kindFiles, ignoredFolders: [] }],
      errors: [fileName("button.tsx", "components", components)],
    },
    {
      filename: "app/models/User.ts",
      code,
      options: [{ kindFiles, sourceRoot: "app" }],
      errors: [fileName("User.ts", "models", "`{kebab-case}.model.ts`")],
    },
  ],
};

runRuleCases("kind-file-names", kindFileNames, cases);
