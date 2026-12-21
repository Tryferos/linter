import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { listItemChildren } from "./list-item-children.ts";

const filename = "file.tsx";
const notListItem = (element: string, list = "ul") => ({ messageId: "notListItem", data: { element, list } }) as const;
const missingListItem = (element: string) =>
  ({ messageId: "missingListItem", data: { component: "Row", element } }) as const;

const cases: RuleCasesFor<typeof listItemChildren> = {
  valid: [
    "<ul><li>a</li></ul>;",
    "<ul>{isShown && <li />}</ul>;",
    "<ul><script /><template /></ul>;",
    "<ul><Row /></ul>;",
    "<ul><Link /></ul>;",
    "<ul><motion.li /></ul>;",
    "return <li />;",
    "<ul><Item render={<li />} /></ul>;",
    "<ul><Item render={<Row />} /></ul>;",
    "<ul><Item render={render} /></ul>;",
    "<ul><Item render='a' /></ul>;",
    "<ul><Item render={<LinkedRow />} /></ul>;",
    "<ul><><li /></></ul>;",
    "<ul>{rows.map((row) => <li key={row} />)}</ul>;",
    "<ul>{rows.map(renderRow)}</ul>;",
    "<ul>{rows.map()}</ul>;",
    "<ul>{rows.filter((row) => <a />)}</ul>;",
    "<ul>{map((row) => <a />)}</ul>;",
    "<ul>{rows[map]((row) => <a />)}</ul>;",
    "<ul>{rows.map((row) => { const link = () => { return <a />; }; return <li>{link()}</li>; })}</ul>;",
    "<ul><li><a /></li></ul>;",
    "<Column render={<div />}><a /></Column>;",
    "<div><a /></div>;",
    "<menu><a /></menu>;",
    "function Row() { return <a />; }",
    "function Row() { if (isPlain) return <li />; return <li><a /></li>; }",
    "function Row() { if (isEmpty) return null; return <li />; }",
    "function Row() { if (isEmpty) return; return <li />; }",
    "function Row() { if (isPlain) return <li />; return <OtherRow />; }",
    "function Row() { if (isPlain) return <li />; return <Link />; }",
    "function Row() { const link = () => <a />; return <li>{link()}</li>; }",
    "function renderRow() { if (isPlain) return <li />; return <a />; }",
    "register(() => isPlain ? <li /> : <a />);",
  ].map((code) => ({ code, filename })),
  invalid: [
    { code: "<ul><a>b</a></ul>;", errors: [{ ...notListItem("a"), ...at(1, 5, 1, 8) }] },
    { code: "<ol><span /><li /></ol>;", errors: [notListItem("span", "ol")] },
    { code: "<ul>{isShown && <a />}</ul>;", errors: [notListItem("a")] },
    { code: "<ul>{isLink ? <a /> : <div />}</ul>;", errors: [notListItem("a"), notListItem("div")] },
    { code: "<ul><><a /></></ul>;", errors: [notListItem("a")] },
    { code: "<ul><Fragment key={x}><a /></Fragment></ul>;", errors: [notListItem("a")] },
    { code: "<ul><React.Fragment><a /></React.Fragment></ul>;", errors: [notListItem("a")] },
    { code: "<ul>{rows.map((row) => <a key={row} />)}</ul>;", errors: [notListItem("a")] },
    { code: "<ul>{rows.flatMap((row) => [] && <a />)}</ul>;", errors: [notListItem("a")] },
    { code: "<ul>{rows.map(function (row) { return <a />; })}</ul>;", errors: [notListItem("a")] },
    {
      code: "<ul>{rows.map((row) => { if (row.isLink) return <a />; return <li />; })}</ul>;",
      errors: [notListItem("a")],
    },
    { code: "<ul>{isShown && rows.filter(Boolean).map((row) => <a />)}</ul>;", errors: [notListItem("a")] },
    { code: "<ul><m.div /></ul>;", errors: [notListItem("div")] },
    { code: "<m.ul><a /></m.ul>;", errors: [notListItem("a")] },
    { code: "<Column render={<ol />}><span /></Column>;", errors: [notListItem("span", "ol")] },
    { code: "<ul><Item render={<a />} /></ul>;", errors: [notListItem("a")] },
    { code: "<ul><Item render={<NextLink />} /></ul>;", errors: [notListItem("NextLink")] },
    { code: "<ul><Item render={<IconButton />} /></ul>;", errors: [notListItem("IconButton")] },
    {
      code: "function Row() { if (isPlain) return <li />; return <a href={x}>b</a>; }",
      errors: [{ ...missingListItem("a"), ...at(1, 53, 1, 65) }],
    },
    {
      code: "function Row() { if (isPlain) return <li />; return <Item render={<Link />} />; }",
      errors: [missingListItem("Link")],
    },
    { code: "const Row = () => (isPlain ? <li /> : <a />);", errors: [missingListItem("a")] },
    { code: "const Row = memo(function Row() { return isPlain ? <li /> : <a />; });", errors: [missingListItem("a")] },
    {
      code: "function Row() { if (isPlain) return <Item render={<li />} />; return <div />; }",
      errors: [missingListItem("div")],
    },
  ].map((testCase) => ({ ...testCase, filename })),
};

runRuleCases("list-item-children", listItemChildren, cases);
