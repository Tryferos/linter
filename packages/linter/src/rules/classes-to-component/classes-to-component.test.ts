import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { classesToComponent } from "./classes-to-component.ts";

const filename = "src/app/page.tsx";
const scrollingDiv = 'const list = <div className="overflow-auto" />;';
const separator = { classes: ["border-{t,b}", "border-{t,b}-*"], component: "Separator" };

function scrollError(className = "overflow-auto") {
  return {
    messageId: "useComponentFrom",
    data: { component: "ScrollArea", importPath: "@/components/ui/scroll-area", className },
  } as const;
}

function separatorError(className: string) {
  return { messageId: "useComponent", data: { component: "Separator", className } } as const;
}

const cases: RuleCasesFor<typeof classesToComponent> = {
  valid: [
    { filename, code: "const size = 42;" },
    { filename, code: 'const list = <ScrollArea className="h-40" />;' },
    { filename, code: 'const list = <div className="overflow-hidden overflow-x-clip" />;' },
    { filename, code: 'const list = <div className="my-overflow-auto overflow-auto-fit" />;' },
    { filename, code: "const styles = { overflow: 'auto' };" },
    { filename: "src/components/ui/table.tsx", code: scrollingDiv },
    { filename: "components/ui/table.tsx", code: scrollingDiv },
    { filename: "src\\components\\ui\\table.tsx", code: scrollingDiv },
    { filename: "src/design/table.tsx", code: scrollingDiv, options: [{ ignoredFolders: ["design"] }] },
    { filename: "src/lib/highlighter.tsx", code: scrollingDiv, options: [{ ignoredFolders: ["lib/highlighter.tsx"] }] },
    { filename, code: 'const row = <div className="border-l border-x" />;', options: [{ replacements: [separator] }] },
    { filename, code: scrollingDiv, options: [{ replacements: [separator] }] },
  ],
  invalid: [
    { filename, code: scrollingDiv, errors: [{ ...scrollError(), ...at(1, 29, 1, 44) }] },
    {
      filename,
      code: 'const list = <div className="h-40 overflow-y-scroll p-2" />;',
      errors: [scrollError("overflow-y-scroll")],
    },
    { filename, code: 'const list = <div className="md:overflow-x-auto" />;', errors: [scrollError("overflow-x-auto")] },
    { filename, code: 'const list = <div className="hover:!overflow-auto" />;', errors: [scrollError()] },
    { filename, code: 'const list = <div className="overflow-auto!" />;', errors: [scrollError()] },
    { filename, code: 'const list = <div className="!overflow-auto" />;', errors: [scrollError()] },
    {
      filename,
      code: "const list = <div className={cn('flex', isOpen && 'overflow-scroll')} />;",
      errors: [scrollError("overflow-scroll")],
    },
    { filename, code: "const classes = `overflow-auto ${size}`;", errors: [scrollError()] },
    { filename: "src/components/ui-kit/table.tsx", code: scrollingDiv, errors: [scrollError()] },
    { filename: "src/my-components/ui/table.tsx", code: scrollingDiv, errors: [scrollError()] },
    {
      filename: "src/components/ui/table.tsx",
      code: scrollingDiv,
      options: [{ ignoredFolders: [] }],
      errors: [scrollError()],
    },
    {
      filename,
      code: 'const row = <div className="flex border-b" />;',
      options: [{ replacements: [separator] }],
      errors: [{ ...separatorError("border-b"), ...at(1, 28, 1, 43) }],
    },
    {
      filename,
      code: 'const row = <div className="sm:border-t-2" />;',
      options: [{ replacements: [separator] }],
      errors: [separatorError("border-t-2")],
    },
  ],
};

runRuleCases("classes-to-component", classesToComponent, cases);
