import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { DEFAULT_LAYERS } from "../../utils/layers.ts";
import { moduleBoundaries } from "./module-boundaries.ts";

const screenLayers = DEFAULT_LAYERS.map((layer) =>
  layer.name === "features" ? { ...layer, entryExports: ["{Module}Screen", "{Module}"] } : layer,
);

const outsideLayers = [
  { name: "shared", paths: ["lib"] },
  { name: "anything", paths: ["*"] },
];
const mainEntryLayers = [
  { name: "features", paths: ["features/*"], isolated: true, entries: ["index", "main"] },
  { name: "app", paths: ["app"] },
];

function higherLayer(from: string, to: string, source: string) {
  return { messageId: "higherLayer", data: { from, to, source } } as const;
}

function otherModule(module: string, source: string) {
  return { messageId: "otherModule", data: { module, layer: "features", source } } as const;
}

function notEntry(module: string) {
  return { messageId: "notEntry", data: { module, entries: "`index`" } } as const;
}

function entryExport(name: string, module = "features/site-layout", expected = "`SiteLayoutScreen` or `SiteLayout`") {
  return { messageId: "entryExport", data: { module, expected, name } } as const;
}

const cases: RuleCasesFor<typeof moduleBoundaries> = {
  valid: [
    { filename: "src/lib/format.ts", code: 'import { cn } from "~/lib/utils";', options: [{ aliases: { "~/": "src" } }] },
    { filename: "src/mdx-components.tsx", code: "export const components = {};", options: [{ allowUnlayered: true }] },
    { filename: "src/lib/format.ts", code: 'import { Card } from "@/components/Card";', options: [{ sourceRoot: "web" }] },
    { filename: "src/features/home/components/Hero.tsx", code: 'import { Row } from "@/components/shared/Row";' },
    { filename: "src/features/home/index.tsx", code: 'import { Hero } from "./components/Hero";' },
    { filename: "src/features/article/article.body/index.tsx", code: 'import { format } from "../lib/format";' },
    { filename: "src/app/page.tsx", code: 'import { HomeScreen } from "@/features/home";' },
    { filename: "src/app/page.tsx", code: 'import { HomeScreen } from "@/features/home/index.tsx";' },
    { filename: "src/app/page.tsx", code: 'import { HomeScreen } from "../features/home/index";' },
    { filename: "src/components/Card.tsx", code: 'import { Button } from "@/components/ui/button";' },
    { filename: "src/components/ui/button.tsx", code: 'import { cn } from "@/lib/utils";' },
    { filename: "src/lib/utils.ts", code: 'import { clsx } from "clsx";' },
    { filename: "src/features/home/data.ts", code: 'import { api } from "@convex/_generated/api";' },
    { filename: "src/mdx-components.tsx", code: 'import { Hero } from "@/features/home/components/Hero";' },
    { filename: "src/lib/format.test.ts", code: 'import { Hero } from "@/features/home/components/Hero";' },
    { filename: "scripts/seed.ts", code: 'import { Hero } from "../src/features/home/components/Hero";' },
    { filename: "src/lib/format.ts", code: 'import { Card } from "~/components/Card";' },
    { filename: "src/app/page.tsx", code: 'const screen = import("@/features/home");' },
    {
      filename: "src/features/site-layout/index.tsx",
      code: "export function SiteLayoutScreen() {}\nexport type SiteLayoutProps = { title: string };",
      options: [{ layers: screenLayers }],
    },
    {
      filename: "src/features/site-layout/index.tsx",
      code: "export function SiteLayout() {}",
      options: [{ layers: screenLayers }],
    },
    {
      filename: "src/features/site-layout/components/Footer.tsx",
      code: "export function Footer() {}",
      options: [{ layers: screenLayers }],
    },
    {
      filename: "src/lib/format.ts",
      code: 'import { Card } from "@/components/Card";',
      options: [{ layers: [{ name: "app", paths: ["components", "lib"] }] }],
    },
    { filename: "src/app/page.tsx", code: "const screen = import(path);" },
    { filename: "src/app/page.tsx", code: "const screen = import(1);" },
    { filename: "src/lib/format.ts", code: 'import { seed } from "../../scripts/seed";', options: [{ layers: outsideLayers }] },
    { filename: "src/features/home/index.tsx", code: "export function Anything() {}" },
    {
      filename: "src/app/index.tsx",
      code: "export function Anything() {}",
      options: [{ layers: [{ name: "app", paths: ["app"], entryExports: ["App"] }] }],
    },
    {
      filename: "src/features/site-layout/index.tsx",
      code: [
        "type Props = {};",
        "export type { Props };",
        "export interface SiteLayoutProps {}",
        "function SiteLayout() {}",
        "export { type Props as LayoutProps, SiteLayout };",
        'export { SiteLayout as "SiteLayoutScreen" };',
        "export const { header } = parts;",
        "export namespace Site.Layout {}",
      ].join("\n"),
      options: [{ layers: screenLayers }],
    },
    {
      filename: "src/features/site-layout/index.tsx",
      code: "export class SiteLayout {}",
      options: [{ layers: screenLayers }],
    },
  ],
  invalid: [
    {
      filename: "src/lib/format.ts",
      code: 'import { Card } from "@/components/Card";',
      errors: [{ ...higherLayer("shared", "components", "@/components/Card"), ...at(1, 22, 1, 41) }],
    },
    {
      filename: "web/lib/format.ts",
      code: 'import { Card } from "@/components/Card";',
      options: [{ sourceRoot: "web" }],
      errors: [higherLayer("shared", "components", "@/components/Card")],
    },
    {
      filename: "src/lib/format.ts",
      code: 'import { Card } from "~/components/Card";',
      options: [{ aliases: { "~/": "src" } }],
      errors: [higherLayer("shared", "components", "~/components/Card")],
    },
    {
      filename: "src/components/ui/button.tsx",
      code: 'import { Row } from "@/components/shared/Row";',
      errors: [higherLayer("ui", "components", "@/components/shared/Row")],
    },
    {
      filename: "src/components/Card.tsx",
      code: 'export { metadata } from "../app/layout";',
      errors: [higherLayer("components", "app", "../app/layout")],
    },
    {
      filename: "src/features/home/components/Hero.tsx",
      code: 'import { ArticleScreen } from "@/features/article";',
      errors: [{ ...otherModule("features/home", "@/features/article"), ...at(1, 31, 1, 51) }],
    },
    {
      filename: "src/features/home/components/Hero.tsx",
      code: 'import { Tag } from "../../article/components/Tag";',
      errors: [otherModule("features/home", "../../article/components/Tag")],
    },
    {
      filename: "src/app/page.tsx",
      code: 'import { Hero } from "@/features/home/components/Hero";',
      errors: [{ ...notEntry("features/home"), ...at(1, 22, 1, 55) }],
    },
    {
      filename: "src/app/page.tsx",
      code: 'const hero = import("@/features/home/components/Hero");',
      errors: [notEntry("features/home")],
    },
    {
      filename: "src/app/page.tsx",
      code: 'export * from "@/features/home/lib/format";',
      errors: [notEntry("features/home")],
    },
    {
      filename: "src/mdx-components.tsx",
      code: "export const components = {};",
      options: [{ allowUnlayered: false }],
      errors: [{ messageId: "unlayered", ...at(1, 1, 1, 30) }],
    },
    {
      filename: "src/features/site-layout/index.tsx",
      code: "export function Footer() {}\nexport const header = 1;",
      options: [{ layers: screenLayers }],
      errors: [{ ...entryExport("Footer"), ...at(1, 17, 1, 23) }, entryExport("header")],
    },
    {
      filename: "src/features/site-layout/index.tsx",
      code: "export default function SiteLayoutScreen() {}",
      options: [{ layers: screenLayers }],
      errors: [entryExport("default")],
    },
    {
      filename: "src/features/site-layout/index.tsx",
      code: 'function Footer() {}\nexport { Footer, Footer as "header" };\nexport * from "./components/Nav";',
      options: [{ layers: screenLayers }],
      errors: [{ ...entryExport("Footer"), ...at(2, 10, 2, 16) }, entryExport("header"), entryExport("*")],
    },
    {
      filename: "src/app/page.tsx",
      code: 'import { Hero } from "@/features/home/components/Hero";',
      options: [{ layers: mainEntryLayers }],
      errors: [{ messageId: "notEntry", data: { module: "features/home", entries: "`index`, `main`" } }],
    },
  ],
};

runRuleCases("module-boundaries", moduleBoundaries, cases);
