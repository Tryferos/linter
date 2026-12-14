import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { classesToComponent } from "./classes-to-component.ts";

const filename = "src/app/page.tsx";
const scrollingDiv = 'const list = <div className="overflow-auto" />;';
const card = { classes: ["rounded-*", "shadow"], component: "Card" };

function defaultError(component: string, className: string, importPath?: string) {
  return importPath === undefined
    ? ({ messageId: "useComponent", data: { component, className } } as const)
    : ({
        messageId: "useComponentFrom",
        data: { component, importPath, className },
      } as const);
}

function scrollError(className = "overflow-auto") {
  return {
    messageId: "useComponentFrom",
    data: {
      component: "ScrollArea",
      importPath: "@/components/ui/ScrollArea",
      className,
    },
  } as const;
}

const cases: RuleCasesFor<typeof classesToComponent> = {
  valid: [
    { filename, code: "const size = 42;" },
    { filename, code: 'const list = <ScrollArea className="h-40" />;' },
    {
      filename,
      code: 'const list = <div className="overflow-hidden overflow-x-clip" />;',
    },
    {
      filename,
      code: 'const list = <div className="my-overflow-auto overflow-auto-fit" />;',
    },
    { filename, code: "const styles = { overflow: 'auto' };" },
    { filename: "src/components/ui/table.tsx", code: scrollingDiv },
    { filename: "components/ui/table.tsx", code: scrollingDiv },
    { filename: "src\\components\\ui\\table.tsx", code: scrollingDiv },
    {
      filename: "src/design/table.tsx",
      code: scrollingDiv,
      options: [{ ignoredFolders: ["design"] }],
    },
    {
      filename: "src/lib/highlighter.tsx",
      code: scrollingDiv,
      options: [{ ignoredFolders: ["lib/highlighter.tsx"] }],
    },
    {
      filename,
      code: 'const row = <div className="rounded-md" />;',
      options: [{ presetComponents: [] }],
    },
    {
      filename,
      code: 'const box = <div className="flex" />;',
      options: [{ replacements: [card] }],
    },
    {
      filename,
      code: 'const row = <div className="gap-2 mt-2 border-b" />;',
      options: [{ presetComponents: ["ScrollArea"] }],
    },
    {
      filename,
      code: 'const list = <div className="overflow-auto" />;',
      options: [{ presetComponents: [] }],
    },
    {
      filename,
      code: 'const row = <div className="gap-2" />;',
      options: [{ presetComponents: ["Spacer"] }],
    },
    {
      filename,
      code: 'const row = <div className="mt-2" />;',
      options: [{ presetComponents: ["Row/Column"] }],
    },
    {
      filename,
      code: 'const row = <div className="mt-2" />;',
      options: [{ presetComponents: ["Separator"] }],
    },
    {
      filename,
      code: scrollingDiv,
      options: [{ presetComponents: ["Separator"] }],
    },
    {
      filename,
      code: 'const row = <div className="flex border border-x p-2 mx-2 my-2 pl-2 mt" />;',
    },
    { filename, code: 'const row = <div className="gaps-2 gap space" />;' },
    {
      filename: "src/components/ui/row.tsx",
      code: 'const row = <div className="gap-2 space-y-2 mt-2 pb-4 border-t" />;',
    },
    {
      filename,
      code: scrollingDiv,
      options: [{ presetComponents: [{ name: "Separator", importPath: "@/components/shared/Separator" }] }],
    },
  ],
  invalid: [
    {
      filename,
      code: scrollingDiv,
      errors: [{ ...scrollError(), ...at(1, 29, 1, 44) }],
    },
    {
      filename,
      code: 'const list = <div className="h-40 overflow-y-scroll p-2" />;',
      errors: [scrollError("overflow-y-scroll")],
    },
    {
      filename,
      code: 'const list = <div className="md:overflow-x-auto" />;',
      errors: [scrollError("overflow-x-auto")],
    },
    {
      filename,
      code: 'const list = <div className="hover:!overflow-auto" />;',
      errors: [scrollError()],
    },
    {
      filename,
      code: 'const list = <div className="overflow-auto!" />;',
      errors: [scrollError()],
    },
    {
      filename,
      code: 'const list = <div className="!overflow-auto" />;',
      errors: [scrollError()],
    },
    {
      filename,
      code: "const list = <div className={cn('flex', isOpen && 'overflow-scroll')} />;",
      errors: [scrollError("overflow-scroll")],
    },
    {
      filename,
      code: "const classes = `overflow-auto ${size}`;",
      errors: [scrollError()],
    },
    {
      filename: "src/components/ui-kit/table.tsx",
      code: scrollingDiv,
      errors: [scrollError()],
    },
    {
      filename: "src/my-components/ui/table.tsx",
      code: scrollingDiv,
      errors: [scrollError()],
    },
    {
      filename: "src/components/ui/table.tsx",
      code: scrollingDiv,
      options: [{ ignoredFolders: [] }],
      errors: [scrollError()],
    },
    {
      filename,
      code: 'const row = <div className="flex border-b" />;',
      errors: [defaultError("Separator", "border-b", "@/components/ui/Separator")],
    },
    {
      filename,
      code: 'const row = <div className="border-t-2" />;',
      errors: [defaultError("Separator", "border-t-2", "@/components/ui/Separator")],
    },
    {
      filename,
      code: 'const row = <div className="flex gap-2" />;',
      errors: [defaultError("Row/Column", "gap-2")],
    },
    {
      filename,
      code: 'const row = <div className="md:gap-x-4" />;',
      errors: [defaultError("Row/Column", "gap-x-4")],
    },
    {
      filename,
      code: 'const row = <div className="space-y-2" />;',
      errors: [defaultError("Row/Column", "space-y-2")],
    },
    {
      filename,
      code: 'const row = <div className="space-x-reverse" />;',
      errors: [defaultError("Row/Column", "space-x-reverse")],
    },
    {
      filename,
      code: 'const row = <div className="mt-4" />;',
      errors: [defaultError("Spacer", "mt-4", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="mb-[10px]" />;',
      errors: [defaultError("Spacer", "mb-[10px]", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="pt-2" />;',
      errors: [defaultError("Spacer", "pt-2", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="lg:pb-8" />;',
      errors: [defaultError("Spacer", "pb-8", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="-mt-2" />;',
      errors: [defaultError("Spacer", "-mt-2", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="flex shadow" />;',
      options: [{ replacements: [card] }],
      errors: [
        {
          messageId: "useComponent",
          data: { component: "Card", className: "shadow" },
          ...at(1, 28, 1, 41),
        },
      ],
    },
    {
      filename,
      code: 'const row = <div className="sm:rounded-lg" />;',
      options: [{ replacements: [card] }],
      errors: [
        {
          messageId: "useComponent",
          data: { component: "Card", className: "rounded-lg" },
        },
      ],
    },
    {
      filename,
      code: scrollingDiv,
      options: [{ replacements: [card] }],
      errors: [scrollError()],
    },
    {
      filename,
      code: 'const row = <div className="rounded-md" />;',
      options: [{ presetComponents: [], replacements: [card] }],
      errors: [
        {
          messageId: "useComponent",
          data: { component: "Card", className: "rounded-md" },
        },
      ],
    },
    {
      filename,
      code: 'const row = <div className="gap-2 mt-2" />;',
      options: [{ presetComponents: ["Spacer"] }],
      errors: [defaultError("Spacer", "mt-2", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="gap-2 mt-2" />;',
      options: [{ presetComponents: ["Row/Column"] }],
      errors: [defaultError("Row/Column", "gap-2")],
    },
    {
      filename,
      code: 'const row = <div className="gap-2 border-t" />;',
      options: [{ presetComponents: ["Separator"] }],
      errors: [defaultError("Separator", "border-t", "@/components/ui/Separator")],
    },
    {
      filename,
      code: scrollingDiv,
      options: [{ presetComponents: ["ScrollArea"] }],
      errors: [scrollError()],
    },
    {
      filename,
      code: 'const row = <div className="mt-4" />;',
      options: [{ presetComponents: [{ name: "Spacer", importPath: "@/components/shared/Spacer" }] }],
      errors: [defaultError("Spacer", "mt-4", "@/components/shared/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="mt-4" />;',
      options: [{ presetComponents: [{ name: "Spacer" }] }],
      errors: [defaultError("Spacer", "mt-4", "@/components/ui/Spacer")],
    },
    {
      filename,
      code: 'const row = <div className="gap-2" />;',
      options: [{ presetComponents: [{ name: "Row/Column", importPath: "@/components/shared/Row" }] }],
      errors: [defaultError("Row/Column", "gap-2", "@/components/shared/Row")],
    },
  ],
};

runRuleCases("classes-to-component", classesToComponent, cases);
