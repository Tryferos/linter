import { join } from "node:path";
import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { DEFAULT_LAYERS, type Submodules } from "../../utils/layers.ts";
import { type ModuleBoundariesOptions, moduleBoundaries } from "./module-boundaries.ts";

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

function nested(submodules: Submodules, entryExports: string[] = ["{Module}"]): [ModuleBoundariesOptions] {
  return [
    {
      layers: [
        { name: "features", paths: ["features/*"], isolated: true, submodules, entryExports },
        { name: "app", paths: ["app"] },
      ],
    },
  ];
}

const named = nested({ paths: ["{name}.*"] });
const folders = nested({ paths: ["modules/*"], ancestor: "entry", descendant: "any", sibling: "none" });
const closed = nested({ paths: ["modules/*"], descendant: "none" });

const MODULES_ROOT = join(import.meta.dirname, "../../../fixtures/modules/src");
const moduleFile = (path: string) => join(MODULES_ROOT, path);
const entryCode = "export const x = 1;";

function requiringEntries(requireEntry: boolean, entries?: string[]): [ModuleBoundariesOptions] {
  const features = { name: "features", paths: ["features/*"], isolated: true, requireEntry, submodules: { paths: ["{name}.*"] } };
  return [{ sourceRoot: MODULES_ROOT, layers: [entries === undefined ? features : { ...features, entries }] }];
}

function submodule(module: string, source: string, relationship: string, target: string) {
  return { messageId: "submodule", data: { module, source, relationship, target } } as const;
}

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
    { filename: "src/features/article/article.sidebar/components/Toc.tsx", code: 'import { a } from "../../lib/format";', options: named },
    { filename: "src/features/article/article.sidebar/components/Toc.tsx", code: 'import { a } from "../hooks/useActive";', options: named },
    { filename: "src/features/article/components/Header.tsx", code: 'import { a } from "../article.layout";', options: named },
    { filename: "src/features/article/index.tsx", code: 'import { a } from "./article.layout/index";', options: named },
    { filename: "src/features/article/article.body/index.tsx", code: 'import { a } from "../article.layout";', options: named },
    { filename: "src/features/article/article.body/article.body.code/Code.tsx", code: 'import { a } from "../../lib/format";', options: named },
    { filename: "src/features/article/article.body/article.body.code/Code.tsx", code: 'import { a } from "../components/Tabs";', options: named },
    { filename: "src/features/article/article.body/article.body.code/Code.tsx", code: 'import { a } from "../../article.sidebar";', options: named },
    { filename: "src/features/article/components/Header.tsx", code: 'import { a } from "../article.share";', options: named },
    { filename: "src/app/page.tsx", code: 'import { a } from "@/features/article";', options: named },
    {
      filename: "src/features/site-layout/site-layout.header/index.tsx",
      code: "export function Header() {}",
      options: nested({ paths: ["{name}.*"] }, ["{Module}Screen"]),
    },
    { filename: "src/features/home/components/Hero.tsx", code: 'import { a } from "../modules/search/lib/query";', options: folders },
    { filename: "src/features/home/modules/search/Search.tsx", code: 'import { a } from "../..";', options: folders },
    { filename: "src/features/home/modules/search/Search.tsx", code: 'import { a } from "./lib/query";', options: folders },
    { filename: "src/features/home/modules.ts", code: 'import { a } from "./lib/format";', options: closed },
    { filename: moduleFile("features/home/components/Hero.tsx"), code: entryCode, options: requiringEntries(true) },
    {
      filename: moduleFile("features/search/search.filters/index.ts"),
      code: entryCode,
      options: requiringEntries(true, ["index", "main"]),
    },
    { filename: moduleFile("features/solo.ts"), code: entryCode, options: requiringEntries(true) },
    { filename: moduleFile("features/cart/Cart.tsx"), code: entryCode, options: requiringEntries(false) },
    { filename: moduleFile("app/page.tsx"), code: 'import { Cart } from "../features/cart/Cart";', options: [{ sourceRoot: MODULES_ROOT }] },
    { filename: moduleFile("app/page.tsx"), code: 'import { Note } from "../features/notes/Note";', options: [{ sourceRoot: MODULES_ROOT }] },
  ],
  invalid: [
    {
      filename: moduleFile("app/page.tsx"),
      code: 'import { Hero } from "../features/home/components/Hero";',
      options: [{ sourceRoot: MODULES_ROOT }],
      errors: [notEntry("features/home")],
    },
    {
      filename: moduleFile("app/page.tsx"),
      code: 'import { Home } from "../features/home/index";',
      options: [{ sourceRoot: MODULES_ROOT, layers: [{ name: "features", paths: ["features/*"], isolated: true, entries: ["components/**"] }, { name: "app", paths: ["app"] }] }],
      errors: [{ messageId: "notEntry", data: { module: "features/home", entries: "`components/**`" } }],
    },
    {
      filename: moduleFile("features/cart/Cart.tsx"),
      code: entryCode,
      options: requiringEntries(true, ["index", "lib/index"]),
      errors: [
        { messageId: "missingEntry", data: { module: "features/cart", entries: "`index`, `lib/index`" }, ...at(1, 1, 1, 20) },
      ],
    },
    {
      filename: moduleFile("features/notes/Note.tsx"),
      code: entryCode,
      options: requiringEntries(true),
      errors: [{ messageId: "missingEntry", data: { module: "features/notes", entries: "`index`" } }],
    },
    {
      filename: moduleFile("features/search/search.results/List.tsx"),
      code: entryCode,
      options: requiringEntries(true),
      errors: [
        { messageId: "missingEntry", data: { module: "features/search", entries: "`index`" } },
        { messageId: "missingEntry", data: { module: "features/search/search.results", entries: "`index`" } },
      ],
    },
    {
      filename: "src/features/article/components/Header.tsx",
      code: 'import { a } from "../article.layout/components/Banner";',
      options: named,
      errors: [{ ...notEntry("features/article/article.layout"), ...at(1, 19, 1, 56) }],
    },
    {
      filename: "src/features/article/article.body/index.tsx",
      code: 'import { a } from "../article.sidebar/hooks/useActive";',
      options: named,
      errors: [notEntry("features/article/article.sidebar")],
    },
    {
      filename: "src/features/article/index.tsx",
      code: 'import { a } from "./article.body/article.body.code";',
      options: named,
      errors: [notEntry("features/article/article.body")],
    },
    {
      filename: "src/features/article/article.body/article.body.code/Code.tsx",
      code: 'import { a } from "../../article.sidebar/hooks/useActive";',
      options: named,
      errors: [notEntry("features/article/article.sidebar")],
    },
    {
      filename: "src/app/page.tsx",
      code: 'import { a } from "@/features/article/article.layout";',
      options: named,
      errors: [notEntry("features/article")],
    },
    {
      filename: "src/features/home/modules/search/Search.tsx",
      code: 'import { a } from "../filters";',
      options: folders,
      errors: [
        {
          ...submodule("features/home/modules/search", "../filters", "sibling", "features/home/modules/filters"),
          ...at(1, 19, 1, 31),
        },
      ],
    },
    {
      filename: "src/features/home/modules/search/Search.tsx",
      code: 'import { a } from "../../lib/format";',
      options: folders,
      errors: [notEntry("features/home")],
    },
    {
      filename: "src/features/home/components/Hero.tsx",
      code: 'import { a } from "../modules/search";',
      options: closed,
      errors: [submodule("features/home", "../modules/search", "descendant", "features/home/modules/search")],
    },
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
