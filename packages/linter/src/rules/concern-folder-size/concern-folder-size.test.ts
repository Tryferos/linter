import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { FIXTURE_ROOT, fixtureFile } from "../../../test/structure-fixture.ts";
import { concernFolderSize } from "./concern-folder-size.ts";

const code = "export const value = 1;";
const sourceRoot = FIXTURE_ROOT;

const cases: RuleCasesFor<typeof concernFolderSize> = {
  valid: [
    "export const total = 1;",
    { filename: fixtureFile("components/menu/Menu.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/ui/button.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/load/Spinner.test.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/load/Spinner.tsx"), code, options: [{ sourceRoot, kindFolders: ["hooks"] }] },
    { filename: fixtureFile("components/missing/File.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/load/Spinner.tsx"), code, options: [{ sourceRoot: fixtureFile("app") }] },
    { filename: fixtureFile("features/route/components/pins/Pin.tsx"), code, options: [{ sourceRoot }] },
  ],
  invalid: [
    {
      filename: fixtureFile("components/load/Spinner.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "tooFew", data: { folder: "load", kind: "components" }, ...at(1, 1, 1, 24) }],
    },
    {
      filename: fixtureFile("components/load/Spinner.tsx"),
      code,
      options: [{ sourceRoot, kindFolders: ["components"] }],
      errors: [{ messageId: "tooFew", data: { folder: "load", kind: "components" } }],
    },
    {
      filename: fixtureFile("features/stay/components/stay-list/StayList.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "onlyFolder", data: { folder: "stay-list", kind: "components" }, ...at(1, 1, 1, 24) }],
    },
  ],
};

runRuleCases("concern-folder-size", concernFolderSize, cases);
