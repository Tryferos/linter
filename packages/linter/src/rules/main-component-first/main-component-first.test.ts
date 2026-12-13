import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { mainComponentFirst } from "./main-component-first.ts";

const filename = "src/components/Card.tsx";
const mainFirst = { messageId: "mainFirst", data: { component: "Card" } } as const;
const main = "export function Card() { return <Title />; }";

function otherComponent(name: string) {
  return { messageId: "otherComponent", data: { name, component: "Card" } } as const;
}

function functionOfLines(declaration: string, lines: number): string {
  return `${declaration} {${"\n".repeat(lines - 1)}}`;
}

function jsxVariable(name: string, component = "Card") {
  return { messageId: "jsxVariable", data: { name, component } } as const;
}

function smallHelpers(name: string, lines: number, max: number) {
  return { messageId: "smallHelpers", data: { name, lines: String(lines), max: String(max) } } as const;
}

const cases: RuleCasesFor<typeof mainComponentFirst> = {
  valid: [
    { filename, code: `${main}\nexport function formatTitle() { return 1; }` },
    { filename, code: `${main}\n${functionOfLines("function format()", 31)}`, options: [{ maxHelperLines: 31 }] },
    { filename, code: "export const Card = () => <div />;" },
    { filename, code: "export default function Card() { return <div />; }" },
    { filename, code: `type Props = { title: string };\nconst gap = 4;\n${main}` },
    { filename, code: "export const gap = 4;" },
    { filename: "src/components/Card.shared.tsx", code: main },
    { filename, code: `${main}\n${functionOfLines("function format()", 30)}` },
    { filename, code: `${main}\n${functionOfLines("export function CardTitle()", 31)}` },
    { filename, code: `${main}\nexport function CardSkeleton() { return <div />; }` },
    { filename, code: `${main}\nfunction Title() { return <h2 />; }` },
    { filename: "src/pages/Card.tsx", code: "function Title() {}" },
    { filename: "src/components/card.ts", code: "function format() {}" },
    { filename: "src/my-components/Card.tsx", code: "function Title() {}" },
    { filename, code: "function Title() {}", options: [{ componentFolders: ["views"] }] },
    { filename: "src/components/ui/button.tsx", code: "function Title() {}" },
    { filename: "src/components/ui/button.tsx", code: "function Title() {}", options: [{ componentFolders: ["components"] }] },
    { filename: "src/components/legacy/button.tsx", code: "function Title() {}", options: [{ ignoredFolders: ["components/legacy"] }] },
    { filename, code: `const icon = <svg />;\n${main}` },
    { filename, code: "export function Card() { const title = 'Hi'; return <h2>{title}</h2>; }" },
    { filename, code: "export function Card() { const isOpen = a && b; const label = isOpen ? 'a' : 'b'; let empty; return null; }" },
    { filename, code: `${main}\nfunction format() { const node = <b />; return node; }` },
    { filename: "src/pages/Card.tsx", code: "export function Card() { const title = <h2 />; return title; }" },
  ],
  invalid: [
    {
      filename,
      code: "export function Card() { const title = <h2 />; return title; }",
      errors: [{ ...jsxVariable("title"), ...at(1, 32, 1, 46) }],
    },
    { filename, code: "export const Card = () => { const body = <></>; return body; };", errors: [jsxVariable("body")] },
    { filename, code: "export function Card() { const icon = isOpen ? null : <svg />; return icon; }", errors: [jsxVariable("icon")] },
    { filename, code: "export function Card() { const icon = isOpen ? <svg /> : null; return icon; }", errors: [jsxVariable("icon")] },
    { filename, code: "export function Card() { const badge = isNew && <span />; return badge; }", errors: [jsxVariable("badge")] },
    {
      filename,
      code: "export function Card() { return items.map((item) => { const row = <li />; return row; }); }",
      errors: [jsxVariable("row")],
    },
    {
      filename,
      code: `${main}\nfunction Title() { const text = <span />; return text; }`,
      errors: [jsxVariable("text", "Title")],
    },
    {
      filename: "src/components/ui/button.tsx",
      code: "function Title() {}",
      options: [{ ignoredFolders: [] }],
      errors: [{ ...mainFirst, data: { component: "Button" }, ...at(1, 1, 1, 20) }],
    },
    { filename, code: `function Title() { return <h2 />; }\n${main}`, errors: [mainFirst] },
    { filename, code: "function Card() { return <div />; }\nexport { Card };", errors: [mainFirst] },
    { filename, code: "export const Title = () => <h2 />;", errors: [mainFirst] },
    { filename: "components/Card.tsx", code: "function Title() {}", errors: [mainFirst] },
    { filename: "src\\components\\Card.tsx", code: "function Title() {}", errors: [mainFirst] },
    { filename, code: `${main}\n${functionOfLines("function format()", 31)}`, errors: [{ ...smallHelpers("format", 31, 30), ...at(2, 1, 32, 2) }] },
    { filename, code: `${main}\n${functionOfLines("function CardTitle()", 31)}`, errors: [smallHelpers("CardTitle", 31, 30)] },
    { filename, code: `${main}\n${functionOfLines("export const format = () =>", 31)}`, errors: [smallHelpers("format", 31, 30)] },
    { filename, code: `${main}\nexport function Title() { return <h2 />; }`, errors: [{ ...otherComponent("Title"), ...at(2, 8, 2, 43) }] },
    { filename, code: `${main}\nexport const Badge = () => <span />;`, errors: [otherComponent("Badge")] },
    {
      filename,
      code: `${main}\n${functionOfLines("export function Title()", 31)}`,
      errors: [otherComponent("Title")],
    },
    {
      filename,
      code: `${main}\n${functionOfLines("function format()", 3)}`,
      options: [{ maxHelperLines: 2 }],
      errors: [smallHelpers("format", 3, 2)],
    },
    {
      filename: "src/ui/views/Card.tsx",
      code: `${main}\n${functionOfLines("function format()", 31)}`,
      options: [{ componentFolders: ["ui/views"] }],
      errors: [smallHelpers("format", 31, 30)],
    },
  ],
};

runRuleCases("main-component-first", mainComponentFirst, cases);
