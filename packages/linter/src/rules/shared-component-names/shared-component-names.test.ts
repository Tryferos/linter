import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { FIXTURE_ROOT, fixtureFile } from "../../../test/structure-fixture.ts";
import { sharedComponentNames } from "./shared-component-names.ts";

const code = "export const value = 1;";
const sourceRoot = FIXTURE_ROOT;
const buttonError = { messageId: "markShared", data: { file: "button.tsx", count: "2", name: "button" } } as const;

const cases: RuleCasesFor<typeof sharedComponentNames> = {
  valid: [
    "export const total = 1;",
    { filename: fixtureFile("components/Logo.test.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/shared/Row.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Avatar.shared.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Header.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/ui/button.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/missing.shared.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Card.tsx"), code, options: [{ sourceRoot, componentFolders: ["views"] }] },
    { filename: fixtureFile("components/Card.tsx"), code, options: [{ sourceRoot, aliases: { "~/": sourceRoot } }] },
    { filename: fixtureFile("components/Card.tsx"), code, options: [{ sourceRoot, ignoredFolders: ["components"] }] },
  ],
  invalid: [
    {
      filename: fixtureFile("components/Card.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "markShared", data: { file: "Card.tsx", count: "2", name: "Card" }, ...at(1, 1, 1, 24) }],
    },
    {
      filename: fixtureFile("components/Card.tsx"),
      code,
      options: [{ sourceRoot, aliases: { "@/": sourceRoot }, componentFolders: ["components"] }],
      errors: [{ messageId: "markShared", data: { file: "Card.tsx", count: "2", name: "Card" } }],
    },
    {
      filename: fixtureFile("components/Badge.shared.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "unmarkShared", data: { file: "Badge.shared.tsx", count: "1", name: "Badge" }, ...at(1, 1, 1, 24) }],
    },
    {
      filename: fixtureFile("components/ui/button.tsx"),
      code,
      options: [{ sourceRoot, ignoredFolders: [] }],
      errors: [buttonError],
    },
  ],
};

runRuleCases("shared-component-names", sharedComponentNames, cases);
