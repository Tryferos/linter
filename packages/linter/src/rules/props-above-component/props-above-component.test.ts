import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { propsAboveComponent } from "./props-above-component.ts";

const filename = "src/components/Card.tsx";
const mainData = { component: "Card", props: "Props" };
const titleData = { component: "Title", props: "TitleProps" };
const undestructured = "export function Card(props: Props) { return <div {...props} />; }";

const cases: RuleCasesFor<typeof propsAboveComponent> = {
  valid: [
    { filename, code: "export { helper } from './helper';" },
    { filename, code: "export function renderCard(props: Props) {}" },
    { filename, code: "type Props = { title: string };\nexport function Card({ title }: Props) { return <h2>{title}</h2>; }" },
    { filename, code: "export type Props = { title: string };\nexport const Card = ({ title }: Props) => <h2>{title}</h2>;" },
    { filename, code: "type Props = { title: string };\nexport default function Card({ title }: Props) { return <h2>{title}</h2>; }" },
    { filename, code: "type TitleProps = { text: string };\nfunction Title({ text }: TitleProps) { return <h2>{text}</h2>; }" },
    { filename, code: "import type { Props } from './card.types';\nexport function Card({ title }: Props) { return <h2>{title}</h2>; }" },
    { filename, code: "export function Card() { return <div />; }" },
    { filename, code: "function format(value: string) { return value; }" },
    { filename: "src/components/Card.shared.tsx", code: "type Props = { a: 1 };\nexport function Card({ a }: Props) { return a; }" },
    { filename: "src/pages/Card.tsx", code: undestructured },
    { filename: "src/components/Card.ts", code: "export function Card(props: Props) {}" },
    { filename: "src/components-old/Card.tsx", code: undestructured },
    { filename, code: undestructured, options: [{ componentFolders: ["views"] }] },
    { filename: "src/components/ui/button.tsx", code: undestructured },
    { filename: "src/components/ui/button.tsx", code: undestructured, options: [{ componentFolders: ["components"] }] },
    { filename: "src/components/legacy/button.tsx", code: undestructured, options: [{ ignoredFolders: ["components/legacy"] }] },
  ],
  invalid: [
    {
      filename: "src/components/ui/button.tsx",
      code: undestructured,
      options: [{ ignoredFolders: [] }],
      errors: [{ messageId: "destructure", data: { component: "Card", props: "CardProps" }, ...at(1, 22, 1, 34) }],
    },
    { filename, code: undestructured, errors: [{ messageId: "destructure", data: mainData }] },
    { filename, code: "const Title = function (props: TitleProps) {};", errors: [{ messageId: "destructure", data: titleData }] },
    { filename, code: "export function Card({ title }: { title: string }) {}", errors: [{ messageId: "namedType", data: mainData, ...at(1, 22, 1, 50) }] },
    { filename, code: "export function Card({ title }) {}", errors: [{ messageId: "namedType", data: mainData }] },
    { filename, code: "export function Card({ title }: Types.Props) {}", errors: [{ messageId: "namedType", data: mainData }] },
    { filename, code: "export function Card({ title }: CardProps) {}", errors: [{ messageId: "namedType", data: mainData }] },
    { filename, code: "export const Title = ({ text }: Props) => text;", errors: [{ messageId: "namedType", data: titleData }] },
    {
      filename,
      code: "type Props = { title: string };\nconst gap = 4;\nexport function Card({ title }: Props) {}",
      errors: [{ messageId: "typeAbove", data: mainData, ...at(3, 1, 3, 42) }],
    },
    {
      filename,
      code: "function Title({ text }: TitleProps) {}\ntype TitleProps = { text: string };",
      errors: [{ messageId: "typeAbove", data: titleData }],
    },
    { filename: "src\\components\\Card.tsx", code: undestructured, errors: [{ messageId: "destructure", data: mainData }] },
    {
      filename: "src/views/Card.tsx",
      code: undestructured,
      options: [{ componentFolders: ["components", "views"] }],
      errors: [{ messageId: "destructure", data: mainData }],
    },
  ],
};

runRuleCases("props-above-component", propsAboveComponent, cases);
