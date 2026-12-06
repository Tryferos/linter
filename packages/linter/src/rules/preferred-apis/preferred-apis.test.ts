import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { type PreferredApi, preferredApis } from "./preferred-apis.ts";

const use = "Use the wrapper.";

function only(...preferred: PreferredApi[]): [{ preferred: PreferredApi[] }] {
  return [{ preferred }];
}

const dialog = only({ kind: "import", from: "@radix-ui/react-dialog", use, allowedFiles: ["src/components/ui/**", "src/dialogs/**"] });
const toast = only({ kind: "import", from: "sonner", names: ["toast", "default", "*"], use });
const dates = only({ kind: "import", from: "date-fns{,/fp}", names: ["format", "formatISO"], use });
const calls = only({ kind: "call", calls: ["axios.*", "window.alert"], use });
const constructs = only({ kind: "construct", classes: ["Date", "Intl.*"], use, allowedFiles: ["src/lib/dates.ts"] });
const icons = only({ kind: "child", parent: "Button", child: "*Icon", use });
const variants = only({ kind: "prop-literal", component: "Text*", prop: "size", use });
const xmlLang = only({ kind: "prop-literal", component: "svg", prop: "xml:lang", use });
const routes = only({ kind: "argument-literal", calls: ["router.push", "navigate"], use });
const titles = only({ kind: "argument-literal", calls: ["setTitle"], argument: 1, use });

const cases: RuleCasesFor<typeof preferredApis> = {
  valid: [
    "import { Root } from '@radix-ui/react-dialog'; new Date(); router.push('/');",
    { code: "import { Dialog } from '@/components/ui/dialog';", options: dialog },
    { filename: "src/components/ui/dialog.tsx", code: "import * as Dialog from '@radix-ui/react-dialog';", options: dialog },
    { code: "import { Toaster } from 'sonner';", options: toast },
    { code: "import { addDays, formatDistance } from 'date-fns';", options: dates },
    { code: "import 'date-fns';", options: dates },
    { code: "http.get('/'); window.confirm('?'); axiosLike();", options: calls },
    { code: "new Map(); Date.now(); new Temporal.PlainDate(2026, 1, 1);", options: constructs },
    { filename: "src/lib/dates.ts", code: "export const now = () => new Date();", options: constructs },
    { code: "<Button icon={<PlusIcon />}>Add</Button>;", options: icons, filename: "file.tsx" },
    { code: "<Button><span><PlusIcon /></span></Button>;", options: icons, filename: "file.tsx" },
    { code: "<Link><PlusIcon /></Link>;", options: icons, filename: "file.tsx" },
    { code: "<Button>Add {count}</Button>;", options: icons, filename: "file.tsx" },
    { code: "<Text size={size} />; <Text weight='bold' />; <Box size='lg' />; <Text size />;", options: variants, filename: "file.tsx" },
    { code: "<Text size={`${base}-lg`} />; <Text size={sizes.lg} />; <Text size={null} />;", options: variants, filename: "file.tsx" },
    { code: "<Text {...props} />;", options: variants, filename: "file.tsx" },
    { code: "<svg lang='en' />;", options: xmlLang, filename: "file.tsx" },
    { code: "router.push(routes.home); router.push(`/users/${id}`); router.back('/'); navigate();", options: routes },
    { code: "setTitle('Home');", options: titles },
    { code: "router.push(true);", options: routes },
  ],
  invalid: [
    {
      code: "<svg xml:lang='en' />;",
      options: xmlLang,
      filename: "file.tsx",
      errors: [{ messageId: "propLiteral", data: { prop: "xml:lang", component: "svg", use } }],
    },
    {
      code: "import * as Dialog from '@radix-ui/react-dialog';",
      options: dialog,
      errors: [{ messageId: "importModule", data: { module: "@radix-ui/react-dialog", use }, ...at(1, 1, 1, 50) }],
    },
    {
      code: "import toast, { toast as notify, Toaster } from 'sonner';\nimport * as all from 'sonner';",
      options: toast,
      errors: [
        { messageId: "importName", data: { name: "default", module: "sonner", use }, ...at(1, 8, 1, 13) },
        { messageId: "importName", data: { name: "toast", module: "sonner", use } },
        { messageId: "importName", data: { name: "*", module: "sonner", use } },
      ],
    },
    {
      code: "import { formatISO, 'format' as fmt } from 'date-fns/fp';",
      options: dates,
      errors: [
        { messageId: "importName", data: { name: "formatISO", module: "date-fns/fp", use } },
        { messageId: "importName", data: { name: "format", module: "date-fns/fp", use } },
      ],
    },
    {
      filename: "src/features/a.tsx",
      code: "import { Root } from '@radix-ui/react-dialog';",
      options: dialog,
      errors: [{ messageId: "importModule", data: { module: "@radix-ui/react-dialog", use } }],
    },
    {
      code: "axios.get('/users');\nwindow.alert('hi');",
      options: calls,
      errors: [
        { messageId: "call", data: { call: "axios.get", use }, ...at(1, 1, 1, 20) },
        { messageId: "call", data: { call: "window.alert", use } },
      ],
    },
    {
      code: "const today = new Date();\nnew Intl.NumberFormat();",
      options: constructs,
      errors: [
        { messageId: "construct", data: { name: "Date", use }, ...at(1, 15, 1, 25) },
        { messageId: "construct", data: { name: "Intl.NumberFormat", use } },
      ],
    },
    {
      code: "<Button>\n  <PlusIcon /> Add <TrashIcon />\n</Button>;",
      options: icons,
      filename: "file.tsx",
      errors: [
        { messageId: "child", data: { child: "PlusIcon", parent: "Button", use }, ...at(2, 3, 2, 15) },
        { messageId: "child", data: { child: "TrashIcon", parent: "Button", use } },
      ],
    },
    {
      code: "<Text size='lg' />;\n<TextLink size={14} />;\n<Text size={`lg`} />;",
      options: variants,
      filename: "file.tsx",
      errors: [
        { messageId: "propLiteral", data: { prop: "size", component: "Text", use }, ...at(1, 7, 1, 16) },
        { messageId: "propLiteral", data: { prop: "size", component: "TextLink", use } },
        { messageId: "propLiteral", data: { prop: "size", component: "Text", use } },
      ],
    },
    {
      code: "router.push('/users');\nnavigate(`/home`, { replace: true });",
      options: routes,
      errors: [
        { messageId: "argumentLiteral", data: { call: "router.push", use }, ...at(1, 13, 1, 21) },
        { messageId: "argumentLiteral", data: { call: "navigate", use } },
      ],
    },
    {
      code: "setTitle(page, 'Home');",
      options: titles,
      errors: [{ messageId: "argumentLiteral", data: { call: "setTitle", use } }],
    },
    {
      code: "import { formatISO } from 'date-fns';\naxios.post('/');",
      options: [{ preferred: [...dates[0].preferred, ...calls[0].preferred] }],
      errors: [
        { messageId: "importName", data: { name: "formatISO", module: "date-fns", use } },
        { messageId: "call", data: { call: "axios.post", use } },
      ],
    },
  ],
};

runRuleCases("preferred-apis", preferredApis, cases);
