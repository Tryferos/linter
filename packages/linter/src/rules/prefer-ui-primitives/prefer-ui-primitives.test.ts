import { join } from "node:path";
import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { preferUiPrimitives } from "./prefer-ui-primitives.ts";

const sourceRoot = join(import.meta.dirname, "../../../fixtures/primitives/src");
const page = join(sourceRoot, "app/page.tsx");

function primitiveError(element: string, component: string, folder = "components/ui") {
  return { messageId: "usePrimitive", data: { component, element, folder } } as const;
}

const cases: RuleCasesFor<typeof preferUiPrimitives> = {
  valid: [
    { filename: page, code: "<Button />", options: [{ sourceRoot }] },
    { filename: page, code: "<a />", options: [{ sourceRoot }] },
    { filename: page, code: "<ui.button />", options: [{ sourceRoot }] },
    { filename: page, code: "<Item render={<button type='button' />} />", options: [{ sourceRoot }] },
    { filename: page, code: "<Item render={(props) => <button {...props} />} />", options: [{ sourceRoot }] },
    { filename: page, code: "<Item render=<button /> />", options: [{ sourceRoot }] },
    { filename: page, code: "<button />" },
    { filename: join(sourceRoot, "components/ui/native-select.tsx"), code: "<select />", options: [{ sourceRoot }] },
    { filename: page, code: "<button />", options: [{ sourceRoot, primitiveFolders: ["design/primitives"] }] },
    { filename: page, code: "<button />", options: [{ sourceRoot, primitiveFolders: ["missing", "components/ui/button.tsx"] }] },
    { filename: page, code: "<button />", options: [{ sourceRoot, primitives: { input: "Input" } }] },
  ],
  invalid: [
    {
      filename: page,
      code: "<button type='button'>Save</button>",
      options: [{ sourceRoot }],
      errors: [{ ...primitiveError("button", "Button"), ...at(1, 2, 1, 8) }],
    },
    {
      filename: page,
      code: "<form><select /><button /></form>",
      options: [{ sourceRoot }],
      errors: [primitiveError("select", "NativeSelect"), primitiveError("button", "Button")],
    },
    {
      filename: page,
      code: "<><input /><button /></>",
      options: [{ sourceRoot, primitiveFolders: ["design/primitives", "components/ui"] }],
      errors: [primitiveError("input", "Input", "design/primitives"), primitiveError("button", "Button")],
    },
    {
      filename: page,
      code: "<><dialog /><hr /><input /><kbd /><label /><progress /><table /><textarea /></>",
      options: [{ sourceRoot }],
      errors: [
        primitiveError("dialog", "Dialog"),
        primitiveError("hr", "Separator"),
        primitiveError("input", "Input"),
        primitiveError("kbd", "Kbd"),
        primitiveError("label", "Label"),
        primitiveError("progress", "Progress"),
        primitiveError("table", "Table"),
        primitiveError("textarea", "Textarea"),
      ],
    },
    {
      filename: page,
      code: "<Item>{show && <button />}{items.map(() => <button />)}<Item render={() => <div><button /></div>} /></Item>",
      options: [{ sourceRoot }],
      errors: [primitiveError("button", "Button"), primitiveError("button", "Button"), primitiveError("button", "Button")],
    },
    {
      filename: page,
      code: "<select />",
      options: [{ sourceRoot, primitiveFolders: ["design/pascal"] }],
      errors: [primitiveError("select", "NativeSelect", "design/pascal")],
    },
    {
      filename: page,
      code: "<a />",
      options: [{ sourceRoot, primitives: { a: "Button" } }],
      errors: [primitiveError("a", "Button")],
    },
  ],
};

runRuleCases("prefer-ui-primitives", preferUiPrimitives, cases);
