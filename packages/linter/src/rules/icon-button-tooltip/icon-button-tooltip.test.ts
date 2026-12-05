import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { iconButtonTooltip } from "./icon-button-tooltip.ts";

const filename = "src/app/page.tsx";
const iconOnlyButton = "const a = <Button><IconX /></Button>;";

function tooltipError(button = "Button", hint = "Add a tooltip that names the action.") {
  return { messageId: "missingTooltip", data: { button, hint } } as const;
}

const cases: RuleCasesFor<typeof iconButtonTooltip> = {
  valid: [
    { filename, code: "const a = <Button><IconX />{0}</Button>;" },
    { filename, code: "const a = <Close icon={<Button />}><IconX /></Close>;" },
    { filename, code: "const a = <Button>Close</Button>;", options: [{ hint: "Use IconButton." }] },
    { filename: "src/legacy/page.tsx", code: iconOnlyButton, options: [{ ignoredFolders: ["legacy"] }] },
    { filename, code: "const a = <Button>Close</Button>;" },
    { filename, code: "const a = <Button><IconX /> Close</Button>;" },
    { filename, code: "const a = <Button><IconX /><span>Close</span></Button>;" },
    { filename, code: "const a = <Button><IconX />{label}</Button>;" },
    { filename, code: "const a = <Button><IconX />{'Close'}</Button>;" },
    { filename, code: "const a = <Button><IconX />{isOpen && 'Close'}</Button>;" },
    { filename, code: "const a = <Button>{label ?? <IconX />}</Button>;" },
    { filename, code: "const a = <Button><IconX /><Label /></Button>;" },
    { filename, code: 'const a = <Button><IconX /><span className="max-sm:sr-only">Close</span></Button>;' },
    { filename, code: 'const a = <Button><IconX /><span className="sr-only sm:not-sr-only">Close</span></Button>;' },
    { filename, code: 'const a = <Button size="icon" />;' },
    { filename, code: "const a = <Button><img src={avatar} /></Button>;" },
    { filename, code: "const a = <Card><IconX /></Card>;" },
    { filename, code: 'const a = <IconButton tooltip="Close"><IconX /></IconButton>;' },
    { filename, code: "const a = <Tooltip title='Close'><Button><IconX /></Button></Tooltip>;" },
    { filename, code: "const a = <TooltipTrigger asChild><Button><IconX /></Button></TooltipTrigger>;" },
    { filename, code: "const a = <Tooltip.Trigger render={<Button />}><IconX /></Tooltip.Trigger>;" },
    { filename, code: "const a = <Close render={<Button />}><IconX /> Close</Close>;" },
    { filename: "src/components/ui/dialog.tsx", code: iconOnlyButton },
    { filename, code: iconOnlyButton, options: [{ buttons: ["Link"] }] },
    { filename, code: "const a = <Hint><Button><IconX /></Button></Hint>;", options: [{ tooltips: ["Hint"] }] },
    { filename, code: 'const a = <Button hint="Close"><IconX /></Button>;', options: [{ tooltipProp: "hint" }] },
  ],
  invalid: [
    { filename, code: iconOnlyButton, errors: [{ ...tooltipError(), ...at(1, 11, 1, 19) }] },
    {
      filename,
      code: 'const a = <IconButton tooltip="Close"><IconX /></IconButton>;',
      options: [{ tooltipProp: "hint" }],
      errors: [tooltipError("IconButton")],
    },
    {
      filename,
      code: "const a = <Tooltip title='Close'><Button><IconX /></Button></Tooltip>;",
      options: [{ tooltips: ["Hint"] }],
      errors: [tooltipError()],
    },
    { filename, code: "const a = <button type='button'><svg /></button>;", errors: [tooltipError("button")] },
    { filename, code: "const a = <IconButton><XIcon /></IconButton>;", errors: [tooltipError("IconButton")] },
    { filename, code: 'const a = <Button aria-label="Close"><IconX /></Button>;', errors: [tooltipError()] },
    { filename, code: "const a = <Button><link.icon /></Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>\n  {/* icon */}\n  <IconX />\n</Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>{isDark ? <IconMoon /> : <IconSun />}</Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>{isOpen && <IconX />}</Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button><><m.span><IconX /></m.span></></Button>;", errors: [tooltipError()] },
    {
      filename,
      code: 'const a = <Button><IconX /><span className="sr-only">Close</span></Button>;',
      errors: [tooltipError()],
    },
    { filename, code: "const a = <Close render={<Button />}><IconX /></Close>;", errors: [tooltipError()] },
    { filename, code: "const a = <Close render={<Button><IconX /></Button>}>Close</Close>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button {...props}><IconX /></Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>{null}<IconX /></Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>{false}<IconX /></Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>{''}<IconX /></Button>;", errors: [tooltipError()] },
    { filename, code: "const a = <Button>{<IconMoon /> ?? <IconSun />}</Button>;", errors: [tooltipError()] },
    {
      filename,
      code: "const a = <Tooltip.Provider><Button><IconX /></Button></Tooltip.Provider>;",
      errors: [tooltipError()],
    },
    { filename, code: "const a = <Link><IconX /></Link>;", options: [{ buttons: ["Link"] }], errors: [tooltipError("Link")] },
    {
      filename,
      code: iconOnlyButton,
      options: [{ hint: "Use IconButton." }],
      errors: [tooltipError("Button", "Use IconButton.")],
    },
    {
      filename: "src/components/ui/dialog.tsx",
      code: iconOnlyButton,
      options: [{ ignoredFolders: [] }],
      errors: [tooltipError()],
    },
  ],
};

runRuleCases("icon-button-tooltip", iconButtonTooltip, cases);
