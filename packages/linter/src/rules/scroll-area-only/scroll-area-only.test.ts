import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { scrollAreaOnly } from "./scroll-area-only.ts";

const filename = "src/app/page.tsx";
const scrollingDiv = 'const list = <div className="overflow-auto" />;';

function scrollError(component = "ScrollArea", importPath = "@/components/ui/scroll-area") {
  return { messageId: "useScrollArea", data: { component, importPath } } as const;
}

const cases: RuleCasesFor<typeof scrollAreaOnly> = {
  valid: [
    { filename, code: 'const list = <ScrollArea className="h-40" />;' },
    { filename, code: 'const list = <div className="overflow-hidden overflow-x-clip" />;' },
    { filename, code: 'const list = <div className="my-overflow-auto overflow-auto-fit" />;' },
    { filename, code: "const styles = { overflow: 'auto' };" },
    { filename: "src/components/ui/table.tsx", code: scrollingDiv },
    { filename: "components/ui/table.tsx", code: scrollingDiv },
    { filename: "src\\components\\ui\\table.tsx", code: scrollingDiv },
    { filename: "src/design/table.tsx", code: scrollingDiv, options: [{ ignoredFolders: ["design"] }] },
    { filename: "src/components/ui/table.tsx", code: scrollingDiv, options: [{ component: "Scroller" }] },
  ],
  invalid: [
    { filename, code: scrollingDiv, errors: [scrollError()] },
    { filename, code: 'const list = <div className="h-40 overflow-y-scroll p-2" />;', errors: [scrollError()] },
    { filename, code: 'const list = <div className="md:overflow-x-auto" />;', errors: [scrollError()] },
    { filename, code: "const list = <div className={cn('flex', isOpen && 'overflow-scroll')} />;", errors: [scrollError()] },
    { filename, code: "const classes = `overflow-auto ${size}`;", errors: [scrollError()] },
    { filename: "src/components/ui-kit/table.tsx", code: scrollingDiv, errors: [scrollError()] },
    { filename: "src/my-components/ui/table.tsx", code: scrollingDiv, errors: [scrollError()] },
    {
      filename: "src/components/ui/table.tsx",
      code: scrollingDiv,
      options: [{ ignoredFolders: [] }],
      errors: [scrollError()],
    },
    { filename, code: scrollingDiv, options: [{ component: "Scroller" }], errors: [scrollError("Scroller")] },
    {
      filename,
      code: scrollingDiv,
      options: [{ importPath: "@acme/ui" }],
      errors: [scrollError("ScrollArea", "@acme/ui")],
    },
  ],
};

runRuleCases("scroll-area-only", scrollAreaOnly, cases);
