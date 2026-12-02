import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { FIXTURE_ROOT, fixtureFile } from "../../../test/structure-fixture.ts";
import { singleUseFileGrouping } from "./single-use-file-grouping.ts";

const code = "export const value = 1;";
const sourceRoot = FIXTURE_ROOT;

function groupWithHeader(file: string) {
  return { messageId: "groupWithOwner", data: { file, owner: "Header.tsx", kind: "components", folder: "header" } } as const;
}

const cases: RuleCasesFor<typeof singleUseFileGrouping> = {
  valid: [
    { filename: fixtureFile("components/Card.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Header.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/menu/MenuItem.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot, kindFolders: ["hooks"] }] },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot, ignoredFolders: ["components"] }] },
    { filename: fixtureFile("components/Badge.shared.tsx"), code, options: [{ sourceRoot, aliases: { "~/": sourceRoot } }] },
    { filename: fixtureFile("components/missing.tsx"), code, options: [{ sourceRoot }] },
  ],
  invalid: [
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot }], errors: [groupWithHeader("Logo.tsx")] },
    {
      filename: fixtureFile("components/Badge.shared.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [groupWithHeader("Badge.shared.tsx")],
    },
  ],
};

runRuleCases("single-use-file-grouping", singleUseFileGrouping, cases);
