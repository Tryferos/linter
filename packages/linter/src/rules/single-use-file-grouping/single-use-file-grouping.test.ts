import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { FIXTURE_ROOT, fixtureFile } from "../../../test/structure-fixture.ts";
import { singleUseFileGrouping } from "./single-use-file-grouping.ts";

const code = "export const value = 1;";
const sourceRoot = FIXTURE_ROOT;

function groupWithHeader(file: string) {
  return { messageId: "groupWithOwner", data: { file, owner: "Header.tsx", kind: "components", folder: "header" } } as const;
}

const cases: RuleCasesFor<typeof singleUseFileGrouping> = {
  valid: [
    "export const total = 1;",
    { filename: fixtureFile("components/Logo.test.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Divider.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Banner.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Card.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Header.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/menu/MenuItem.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot, kindFolders: ["hooks"] }] },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot, ignoredFolders: ["components"] }] },
    { filename: fixtureFile("components/Badge.shared.tsx"), code, options: [{ sourceRoot, aliases: { "~/": sourceRoot } }] },
    { filename: fixtureFile("components/missing.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("features/trip/components/TripItem.tsx"), code, options: [{ sourceRoot }] },
    { filename: fixtureFile("features/trip/components/TripBadge.tsx"), code, options: [{ sourceRoot }] },
  ],
  invalid: [
    {
      filename: fixtureFile("components/SiteLogo.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "groupWithOwner", data: { file: "SiteLogo.tsx", owner: "SiteHeader.tsx", kind: "components", folder: "site-header" } }],
    },
    {
      filename: fixtureFile("components/FooterLinks.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "groupWithOwner", data: { file: "FooterLinks.tsx", owner: "site_footer.tsx", kind: "components", folder: "site-footer" } }],
    },
    { filename: fixtureFile("components/Logo.tsx"), code, options: [{ sourceRoot }], errors: [{ ...groupWithHeader("Logo.tsx"), ...at(1, 1, 1, 24) }] },
    {
      filename: fixtureFile("components/Logo.tsx"),
      code,
      options: [{ sourceRoot, aliases: { "@/": sourceRoot }, kindFolders: ["components"], ignoredFolders: ["hooks"] }],
      errors: [groupWithHeader("Logo.tsx")],
    },
    {
      filename: fixtureFile("components/Badge.shared.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [groupWithHeader("Badge.shared.tsx")],
    },
    {
      filename: fixtureFile("features/plan/components/PlanItem.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "groupWithOwner", data: { file: "PlanItem.tsx", owner: "PlanList.tsx", kind: "components", folder: "plan-list" } }],
    },
    {
      filename: fixtureFile("features/tour/components/TourItem.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "groupWithOwner", data: { file: "TourItem.tsx", owner: "TourList.tsx", kind: "components", folder: "tour-list" } }],
    },
    {
      filename: fixtureFile("features/route/components/RoutePin.tsx"),
      code,
      options: [{ sourceRoot }],
      errors: [{ messageId: "groupWithOwner", data: { file: "RoutePin.tsx", owner: "RouteMap.tsx", kind: "components", folder: "route-map" } }],
    },
  ],
};

runRuleCases("single-use-file-grouping", singleUseFileGrouping, cases);
