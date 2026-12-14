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

const PRESET_REPLACEMENTS = {
  ScrollArea: {
    classes: ["overflow-{x-,y-,}{auto,scroll}"],
    component: "ScrollArea",
    importPath: "@/components/ui/ScrollArea",
  },
  Separator: {
    classes: ["border-{t,b}", "border-{t,b}-*"],
    component: "Separator",
    importPath: "@/components/ui/Separator",
  },
  "Row/Column": {
    classes: ["gap-*", "space-{x,y}-*"],
    component: "Row/Column",
  },
  Spacer: {
    classes: ["{-,}{m,p}{t,b}-*"],
    component: "Spacer",
    importPath: "@/components/ui/Spacer",
  },
} satisfies Record<string, ClassReplacement>;

export type PresetComponent = keyof typeof PRESET_REPLACEMENTS;

export type PresetComponentOption =
  | PresetComponent
  | {
      /** Built-in replacement to enforce. */
      name: PresetComponent;
      /** Where the component is imported from, named in the message, instead of the built-in path. */
      importPath?: string;
    };

const PRESET_COMPONENTS = Object.keys(PRESET_REPLACEMENTS) as PresetComponent[];

const presetNameSchema = { type: "string" as const, enum: [...PRESET_COMPONENTS] };

function resolvePreset(option: PresetComponentOption): ClassReplacement {
  if (typeof option === "string") return PRESET_REPLACEMENTS[option];
  const preset: ClassReplacement = PRESET_REPLACEMENTS[option.name];
  return option.importPath === undefined ? preset : { ...preset, importPath: option.importPath };
}

export type ClassesToComponentOptions = {
  /**
   * Folders that may use the classes.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
  /**
   * Built-in replacements to enforce: `ScrollArea` for `overflow-auto` and `overflow-scroll`, `Separator` for
   * `border-t` and `border-b`, `Row/Column` for `gap-*` and `space-*`, `Spacer` for `mt-*`, `mb-*`, `pt-*` and `pb-*`.
   * Write `{ name: "Spacer", importPath: "@/components/shared/Spacer" }` to name another import path in the message.
   * @default ["ScrollArea", "Separator", "Row/Column", "Spacer"]
   */
  presetComponents?: PresetComponentOption[];
  /**
   * Your own classes and the component that replaces them, checked after the preset components.
   * @default []
   */
  replacements?: ClassReplacement[];
};

type Options = [ClassesToComponentOptions];
type MessageIds = "useComponent" | "useComponentFrom";

const nameSchema = { type: "string", minLength: 1 } as const;
const VARIANT_PREFIX = /.*:/;

interface CompiledReplacement extends ClassReplacement {
  patterns: RegExp[];
}

function stripVariants(className: string): string {
  return className.replace(VARIANT_PREFIX, "").replaceAll("!", "");
}

export const classesToComponent = createRule<Options, MessageIds>({
  name: "classes-to-component",
  meta: {
    type: "suggestion",
    docs: {
      category: "design-system",
      description:
        "Disallow classes that a design system component replaces, like `overflow-auto` for the scroll area or `gap-2` for Row and Column.",
    },
    messages: {
      useComponent:
        "Use `<{{component}}>` instead of the `{{className}}` class, so the design system styles it in one place.",
      useComponentFrom:
        "Use `<{{component}}>` from `{{importPath}}` instead of the `{{className}}` class, so the design system styles it in one place.",
    },
    schema: [
      {
        type: "object",
        properties: {
          ignoredFolders: foldersSchema,
          presetComponents: {
            type: "array",
            items: {
              anyOf: [
                presetNameSchema,
                {
                  type: "object",
                  properties: { name: presetNameSchema, importPath: nameSchema },
                  required: ["name"],
                  additionalProperties: false,
                },
              ],
            },
          },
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
  defaultOptions: [{}],
  create(
    context,
    [{ ignoredFolders = DEFAULT_IGNORED_FOLDERS, presetComponents = PRESET_COMPONENTS, replacements = [] }],
  ) {
    if (isInFolder(context.filename, ignoredFolders)) return {};
    const compiled: CompiledReplacement[] = [...presetComponents.map(resolvePreset), ...replacements].map(
      (replacement) => ({
        ...replacement,
        patterns: replacement.classes.map(globToRegExp),
      }),
    );

    function reportReplacedClass(node: TSESTree.Node, text: string): void {
      for (const className of text.split(/\s/)) {
        const bareClass = stripVariants(className);
        const match = compiled.find(({ patterns }) => patterns.some((pattern) => pattern.test(bareClass)));
        if (match === undefined) continue;
        const { component, importPath } = match;
        const messageId = importPath === undefined ? "useComponent" : "useComponentFrom";
        context.report({
          node,
          messageId,
          data: { component, importPath, className: bareClass },
        });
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
