import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noBarrelFile } from "./no-barrel-file.ts";

const error = { messageId: "noBarrelFile" } as const;
const domains = [{ name: "domains", paths: ["domains/*"], isolated: true, entries: ["public"] }];

const cases: RuleCasesFor<typeof noBarrelFile> = {
  valid: [
    { filename: "src/lib/format.ts", code: "export const format = (value: number) => String(value);" },
    {
      filename: "src/features/article/article.body/index.ts",
      code: "export * from './Body';",
      options: [{ layers: [{ name: "features", paths: ["features/*"], isolated: true, submodules: { paths: ["{name}.*"] } }] }],
    },
    { filename: "src/lib/format.ts", code: "import { round } from './round'; export const format = round;" },
    { filename: "src/lib/format.ts", code: "export { round } from './round'; export const format = () => '';" },
    { filename: "src/lib/format.ts", code: "export * from './round'; function format() {}" },
    { filename: "src/lib/setup.ts", code: "import './polyfills';" },
    { filename: "src/lib/empty.ts", code: "" },
    { filename: "src/features/home/index.ts", code: "export { HomeScreen } from './HomeScreen';" },
    { filename: "src/features/home/index.tsx", code: "export * from './HomeScreen';" },
    { filename: "src/features/home.ts", code: "export * from './home/HomeScreen';", options: [{ layers: [{ name: "f", paths: ["features/home.ts"], isolated: true }] }] },
    { filename: "src/domains/cart/public.ts", code: "export * from './cart';", options: [{ layers: domains }] },
    { filename: "src/index.ts", code: "export * from './format';" },
    { filename: "postcss.config.mjs", code: "export { default } from '@acme/postcss';" },
    { filename: "web/features/home/index.ts", code: "export * from './HomeScreen';", options: [{ sourceRoot: "web" }] },
  ],
  invalid: [
    { filename: "src/index.config/barrel.ts", code: "export * from './Card';", errors: [error] },
    { filename: "src/theme.config.old/barrel.ts", code: "export * from './Card';", errors: [error] },
    { filename: "src/config.ts", code: "export * from './Card';", errors: [error] },
    { filename: "src/index.ts/a.ts", code: "export * from './Card';", errors: [error] },
    { filename: "src/components/index.ts", code: "export * from './Card';\nexport * from './Row';", errors: [{ ...error, ...at(1, 1, 1, 24) }] },
    { filename: "src/lib/index.ts", code: "export { format } from './format';", errors: [error] },
    { filename: "src/lib/index.ts", code: "export type { Format } from './format';", errors: [error] },
    { filename: "src/lib/index.ts", code: "import { format } from './format';\nexport { format };", errors: [{ ...error, ...at(2, 1, 2, 19) }] },
    { filename: "src/features/home/components/index.ts", code: "export * from './Hero';", errors: [error] },
    { filename: "src/components/index.ts", code: "export * from './Card';", options: [{ layers: [{ name: "components", paths: ["components"] }] }], errors: [error] },
    { filename: "src/features/home/index.ts", code: "export * from './HomeScreen';", options: [{ layers: domains }], errors: [error] },
    { filename: "src/features/home/index.ts", code: "export * from './HomeScreen';", options: [{ sourceRoot: "web" }], errors: [error] },
    { filename: "index.ts", code: "export * from './src';", errors: [error] },
  ],
};

runRuleCases("no-barrel-file", noBarrelFile, cases);
