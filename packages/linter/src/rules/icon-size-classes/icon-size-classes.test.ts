import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { iconSizeClasses } from "./icon-size-classes.ts";

const filename = "src/app/page.tsx";

function sizeError(icon: string) {
  return { messageId: "useSizeClass", data: { icon } } as const;
}

const cases: RuleCasesFor<typeof iconSizeClasses> = {
  valid: [
    { filename, code: 'const icon = <IconCheck className="size-5" />;' },
    { filename, code: "const icon = <IconCheck stroke={2} />;" },
    { filename, code: 'const button = <Button size="sm" />;' },
    { filename, code: 'const button = <IconButton size="icon-xs" tooltip="Copy" />;' },
    { filename, code: 'const art = <Iconography size="lg" />;' },
    { filename, code: "const icon = <Icons.check size={20} />;" },
    { filename, code: 'const link = <IconLink size="sm" />;', options: [{ ignoredComponents: ["IconLink"] }] },
  ],
  invalid: [
    { filename, code: "const icon = <IconCheck size={20} />;", errors: [{ ...sizeError("IconCheck"), ...at(1, 25, 1, 34) }] },
    { filename, code: 'const icon = <Icon2fa size="20" />;', errors: [sizeError("Icon2fa")] },
    { filename, code: "const icon = <CheckIcon size={20} />;", errors: [sizeError("CheckIcon")] },
    { filename, code: "const icon = <Icon size={20} />;", errors: [sizeError("Icon")] },
    { filename, code: "const icon = <IconButterfly size={20} />;", errors: [sizeError("IconButterfly")] },
    { filename, code: "const icon = <Lucide.CheckIcon size={20} />;", errors: [sizeError("Lucide.CheckIcon")] },
    {
      filename,
      code: 'const button = <IconButton size="sm" />;',
      options: [{ ignoredComponents: [] }],
      errors: [sizeError("IconButton")],
    },
  ],
};

runRuleCases("icon-size-classes", iconSizeClasses, cases);
