import { resolve } from "node:path";
import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { fileKindPlacement } from "./file-kind-placement.ts";

const sourceRoot = resolve("src");

const component = "export function Card() { return null; }";
const hook = "export const useCard = () => 1;";
const helper = "export function formatCard() {}";
const value = "export const cardSizes = [1, 2];";

function misplaced(name: string, home: string, folder: string) {
  return { messageId: "misplacedExport", data: { name, home, folder } } as const;
}

const cases: RuleCasesFor<typeof fileKindPlacement> = {
  valid: [
    "export const total = 1;",
    { filename: resolve("src/lib/reuse.ts"), code: "export function reuseCard() {}", options: [{ sourceRoot }] },
    { filename: resolve("src/components/Card.tsx"), code: `${component} ${value}`, options: [{ sourceRoot }] },
    { filename: resolve("src/components/index.ts"), code: "export * from './Card';", options: [{ sourceRoot }] },
    { filename: resolve("src/hooks/useCard.ts"), code: `${hook} ${value}`, options: [{ sourceRoot }] },
    { filename: resolve("src/lib/format-card.ts"), code: `${helper} ${value}`, options: [{ sourceRoot }] },
    { filename: resolve("src/data/card-sizes.ts"), code: value, options: [{ sourceRoot }] },
    { filename: resolve("src/app/page.tsx"), code: `${component} ${hook} ${helper}`, options: [{ sourceRoot }] },
    { filename: resolve("src/data/card-sizes.ts"), code: `function formatCard() {} ${value}`, options: [{ sourceRoot }] },
    { filename: resolve("src/components/card/lib/format-card.ts"), code: helper, options: [{ sourceRoot }] },
    { filename: resolve("src/components/Card.test.tsx"), code: helper, options: [{ sourceRoot }] },
    { filename: resolve("lib/card.ts"), code: component, options: [{ sourceRoot }] },
    { filename: resolve("src/lib/card.ts"), code: component, options: [{ sourceRoot, folders: { lib: "utils" } }] },
    { filename: resolve("../lib/elsewhere.ts"), code: component, options: [{ sourceRoot }] },
  ],
  invalid: [
    { filename: resolve("src/hooks/format-card.ts"), code: helper, options: [{ sourceRoot }], errors: [misplaced("formatCard", "lib", "hooks")] },
    { filename: resolve("src/components/card/Card.tsx"), code: helper, options: [{ sourceRoot }], errors: [misplaced("formatCard", "lib", "components")] },
    { filename: resolve("src/components/Card.tsx"), code: helper, options: [{ sourceRoot }], errors: [{ ...misplaced("formatCard", "lib", "components"), ...at(1, 8, 1, 32) }] },
    { filename: resolve("src/lib/card.tsx"), code: component, options: [{ sourceRoot }], errors: [misplaced("Card", "components", "lib")] },
    { filename: resolve("src/data/card.ts"), code: `${hook} ${helper}`, options: [{ sourceRoot }], errors: [
      misplaced("useCard", "hooks", "data"),
      misplaced("formatCard", "lib", "data"),
    ] },
    {
      filename: resolve("src/components/card-sizes.ts"),
      code: value,
      options: [{ sourceRoot }],
      errors: [
        {
          messageId: "componentsNeedJsx",
          data: { folder: "components", file: "card-sizes.ts", hooks: "hooks", lib: "lib", data: "data" },
          ...at(1, 1, 1, 33),
        },
      ],
    },
    {
      filename: resolve("src/utils/card.ts"),
      code: hook,
      options: [{ sourceRoot, folders: { lib: "utils" } }],
      errors: [misplaced("useCard", "hooks", "utils")],
    },
    { filename: resolve("web/lib/card.ts"), code: hook, options: [{ sourceRoot: resolve("web") }], errors: [misplaced("useCard", "hooks", "lib")] },
  ],
};

runRuleCases("file-kind-placement", fileKindPlacement, cases);
