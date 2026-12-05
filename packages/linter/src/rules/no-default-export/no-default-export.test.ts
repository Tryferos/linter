import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noDefaultExport } from "./no-default-export.ts";

const error = { messageId: "noDefaultExport" } as const;
const next: [{ framework: "next" }] = [{ framework: "next" }];
const routeFiles = [
  "template",
  "loading",
  "error",
  "global-error",
  "not-found",
  "default",
  "twitter-image",
  "icon",
  "apple-icon",
  "robots",
  "manifest",
];

const cases: RuleCasesFor<typeof noDefaultExport> = {
  valid: [
    { filename: "src/lib/format.ts", code: "export function format() {}" },
    { filename: "src/lib/format.ts", code: "const format = () => ''; export { format };" },
    { filename: "src/lib/format.ts", code: "export { format as formatValue } from './value';" },
    { filename: "src/lib/format.ts", code: "export { default as format } from './value';" },
    { filename: "src/lib/format.ts", code: "export { 'kebab-name' as kebab } from './value';" },
    { filename: "src/lib/format.ts", code: "import format from 'format'; export const run = format;" },
    { filename: "vite.config.ts", code: "export default {};" },
    { filename: "next.config.mjs", code: "export default {};" },
    { filename: "packages/web/tailwind.config.cjs", code: "export default {};" },
    { filename: "src/components/Card.stories.tsx", code: "export default { title: 'Card' };" },
    { filename: ".storybook/preview.ts", code: "export default {};" },
    { filename: "convex/schema.ts", code: "export default defineSchema({});" },
    { filename: "convex/http.ts", code: "export default http;" },
    { filename: "apps/api/convex/crons.ts", code: "export default crons;" },
    { filename: "src/types/svg.d.ts", code: "declare module '*.svg' { const url: string; export default url; }" },
    { filename: "src/app/page.tsx", code: "export default function Page() {}", options: next },
    { filename: "src/app/blog/[slug]/layout.tsx", code: "export default function Layout() {}", options: next },
    { filename: "app/(marketing)/opengraph-image.tsx", code: "export default function Image() {}", options: next },
    { filename: "app/sitemap.ts", code: "export default function sitemap() {}", options: next },
    { filename: "src/pages/index.tsx", code: "export default function Home() {}", options: next },
    { filename: "src/pages/api/users.ts", code: "export default function handler() {}", options: next },
    ...routeFiles.map((file) => ({ filename: `src/app/${file}.tsx`, code: "export default 1;", options: next })),
    { filename: "src/lib/legacy.ts", code: "export default 1;", options: [{ allowedFiles: ["src/lib/legacy.ts"] }] },
  ],
  invalid: [
    { filename: "src/lib/format.ts", code: "export default function format() {}", errors: [{ ...error, ...at(1, 1, 1, 36) }] },
    { filename: "src/lib/format.ts", code: "export default {};", errors: [error] },
    { filename: "src/lib/format.ts", code: "const format = 1;\nexport { format as default };", errors: [{ ...error, ...at(2, 10, 2, 27) }] },
    { filename: "src/lib/format.ts", code: "export { default } from './value';", errors: [error] },
    { filename: "src/lib/format.ts", code: "export { format as 'default' } from './value';", errors: [error] },
    { filename: "src/app/page.tsx", code: "export default function Page() {}", errors: [error] },
    { filename: "src/pages/index.tsx", code: "export default function Home() {}", errors: [error] },
    { filename: "src/app/components/Hero.tsx", code: "export default function Hero() {}", options: next, errors: [error] },
    { filename: "src/app/page.helpers.ts", code: "export default 1;", options: next, errors: [error] },
    { filename: "src/components/config.ts", code: "export default {};", errors: [error] },
    { filename: "convex/articles.ts", code: "export default {};", errors: [error] },
    { filename: "vite.config.ts", code: "export default {};", options: [{ allowedFiles: ["src/lib/legacy.ts"] }], errors: [error] },
    { filename: "src/app/page.tsx", code: "export default 1;", options: [{ allowedFiles: ["src/lib/*.ts"], framework: "next" }], errors: [error] },
  ],
};

runRuleCases("no-default-export", noDefaultExport, cases);
