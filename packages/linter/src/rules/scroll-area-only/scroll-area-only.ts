import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";

const DEFAULT_COMPONENT = "ScrollArea";
const DEFAULT_IMPORT_PATH = "@/components/ui/scroll-area";
const SCROLL_CLASS = /(^|\s|:)overflow-(x-|y-)?(auto|scroll)(?=\s|$)/;

type Options = [{ ignoredFolders?: string[]; component?: string; importPath?: string }];
type MessageIds = "useScrollArea";

const nameSchema = { type: "string", minLength: 1 } as const;

export const scrollAreaOnly = createRule<Options, MessageIds>({
  name: "scroll-area-only",
  meta: {
    type: "suggestion",
    docs: {
      category: "design-system",
      description: "Disallow `overflow-auto` and `overflow-scroll` classes; scroll through the scroll area component.",
    },
    messages: {
      useScrollArea:
        "Wrap scrolling content in `<{{component}}>` from `{{importPath}}` instead of an `overflow-auto` or `overflow-scroll` class, so every scrollbar looks the same.",
    },
    schema: [
      {
        type: "object",
        properties: { ignoredFolders: foldersSchema, component: nameSchema, importPath: nameSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [
    { ignoredFolders: DEFAULT_IGNORED_FOLDERS, component: DEFAULT_COMPONENT, importPath: DEFAULT_IMPORT_PATH },
  ],
  create(
    context,
    [{ ignoredFolders = DEFAULT_IGNORED_FOLDERS, component = DEFAULT_COMPONENT, importPath = DEFAULT_IMPORT_PATH }],
  ) {
    if (isInFolder(context.filename, ignoredFolders)) return {};

    function reportIfScrollClass(node: TSESTree.Node, text: string): void {
      if (!SCROLL_CLASS.test(text)) return;
      context.report({ node, messageId: "useScrollArea", data: { component, importPath } });
    }

    return {
      Literal(node) {
        if (typeof node.value === "string") reportIfScrollClass(node, node.value);
      },
      TemplateElement(node) {
        reportIfScrollClass(node, node.value.raw);
      },
    };
  },
});
