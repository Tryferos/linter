import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";
import { globToRegExp } from "../../utils/globs.ts";

export type ClassReplacement = {
  /** Globs of class names, matched without variants like `md:`. */
  classes: string[];
  /** Component to use instead. */
  component: string;
  /** Where the component is imported from, named in the message. */
  importPath?: string;
};

const DEFAULT_REPLACEMENTS: ClassReplacement[] = [
  { classes: ["overflow-{x-,y-,}{auto,scroll}"], component: "ScrollArea", importPath: "@/components/ui/scroll-area" },
];

export type ClassesToComponentOptions = {
  /**
   * Folders that may use the classes.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
  /**
   * Classes and the component that replaces them.
   * @default [{ classes: ["overflow-{x-,y-,}{auto,scroll}"], component: "ScrollArea", importPath: "@/components/ui/scroll-area" }]
   */
  replacements?: ClassReplacement[];
};

type Options = [ClassesToComponentOptions];
type MessageIds = "useComponent" | "useComponentFrom";

const nameSchema = { type: "string", minLength: 1 } as const;
const VARIANT_PREFIX = /^.*:!?|^!/;

interface CompiledReplacement extends ClassReplacement {
  patterns: RegExp[];
}

function stripVariants(className: string): string {
  return className.replace(VARIANT_PREFIX, "");
}

export const classesToComponent = createRule<Options, MessageIds>({
  name: "classes-to-component",
  meta: {
    type: "suggestion",
    docs: {
      category: "design-system",
      description: "Disallow classes that a design system component replaces, like `overflow-auto` for the scroll area.",
    },
    messages: {
      useComponent: "Use `<{{component}}>` instead of the `{{className}}` class, so the design system styles it in one place.",
      useComponentFrom:
        "Use `<{{component}}>` from `{{importPath}}` instead of the `{{className}}` class, so the design system styles it in one place.",
    },
    schema: [
      {
        type: "object",
        properties: {
          ignoredFolders: foldersSchema,
          replacements: {
            type: "array",
            items: {
              type: "object",
              properties: {
                classes: { type: "array", items: nameSchema, minItems: 1 },
                component: nameSchema,
                importPath: nameSchema,
              },
              required: ["classes", "component"],
              additionalProperties: false,
            },
          },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ ignoredFolders: DEFAULT_IGNORED_FOLDERS, replacements: DEFAULT_REPLACEMENTS }],
  create(context, [{ ignoredFolders = DEFAULT_IGNORED_FOLDERS, replacements = DEFAULT_REPLACEMENTS }]) {
    if (isInFolder(context.filename, ignoredFolders)) return {};
    const compiled: CompiledReplacement[] = replacements.map((replacement) => ({
      ...replacement,
      patterns: replacement.classes.map(globToRegExp),
    }));

    function reportReplacedClass(node: TSESTree.Node, text: string): void {
      for (const className of text.split(/\s+/)) {
        const bareClass = stripVariants(className);
        const match = compiled.find(({ patterns }) => patterns.some((pattern) => pattern.test(bareClass)));
        if (match === undefined) continue;
        const { component, importPath } = match;
        const messageId = importPath === undefined ? "useComponent" : "useComponentFrom";
        context.report({ node, messageId, data: { component, importPath, className: bareClass } });
        return;
      }
    }

    return {
      Literal(node) {
        if (typeof node.value === "string") reportReplacedClass(node, node.value);
      },
      TemplateElement(node) {
        reportReplacedClass(node, node.value.raw);
      },
    };
  },
});
