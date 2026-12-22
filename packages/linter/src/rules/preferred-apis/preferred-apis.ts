import { relative } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { JSONSchema4 } from "@typescript-eslint/utils/json-schema";
import { createRule } from "../../utils/create-rule.ts";
import { normalizePath } from "../../utils/folders.ts";
import { globToRegExp, globsSchema, matchesAnyGlob } from "../../utils/globs.ts";
import { getJsxName } from "../../utils/jsx-names.ts";
import { getStaticPath } from "../../utils/static-path.ts";

type Preference = {
  /** What to do instead. Ends the message. */
  use: string;
  /** Globs of files, relative to where the linter runs, that may use the restricted API, like its wrapper. */
  allowedFiles?: string[];
};

/**
 * Imports from modules matching a glob, or only the given names. `default` and `*` name the default and namespace
 * imports.
 */
export type PreferredImport = Preference & { kind: "import"; from: string; names?: string[] };
/** Calls whose path, like `fetch` or `axios.*`, matches a glob. */
export type PreferredCall = Preference & { kind: "call"; calls: string[] };
/** `new` expressions of matching classes. */
export type PreferredConstruct = Preference & { kind: "construct"; classes: string[] };
/** A JSX element directly inside another one, like an icon a button takes as a prop. */
export type PreferredChild = Preference & { kind: "child"; parent: string; child: string };
/** A string or number literal passed to a prop of matching components. */
export type PreferredPropLiteral = Preference & { kind: "prop-literal"; component: string; prop: string };
/** A string or number literal passed to matching calls, as the argument at `argument` (0 by default). */
export type PreferredArgumentLiteral = Preference & { kind: "argument-literal"; calls: string[]; argument?: number };

export type PreferredApi =
  | PreferredImport
  | PreferredCall
  | PreferredConstruct
  | PreferredChild
  | PreferredPropLiteral
  | PreferredArgumentLiteral;

export type PreferredApisOptions = {
  /** APIs to report, each with what to use instead. */
  preferred?: PreferredApi[];
};

type Options = [PreferredApisOptions];
type MessageIds = "importModule" | "importName" | "call" | "construct" | "child" | "propLiteral" | "argumentLiteral";

const text = { type: "string", minLength: 1 } as const;
const texts = { type: "array", items: text, minItems: 1, uniqueItems: true } as const;

const preferenceSchema = (
  kind: PreferredApi["kind"],
  properties: Record<string, JSONSchema4>,
  required: string[],
): JSONSchema4 => ({
  type: "object",
  properties: { kind: { type: "string", enum: [kind] }, use: text, allowedFiles: globsSchema, ...properties },
  required: ["kind", "use", ...required],
  additionalProperties: false,
});

function matches(glob: string, value: string): boolean {
  return globToRegExp(glob).test(value);
}

function isLiteral(
  node: TSESTree.Node | null | undefined,
): node is TSESTree.Literal | TSESTree.TemplateLiteral {
  if (node?.type === AST_NODE_TYPES.TemplateLiteral) return node.expressions.length === 0;
  return node?.type === AST_NODE_TYPES.Literal && (typeof node.value === "string" || typeof node.value === "number");
}

function isLiteralValue(value: TSESTree.JSXAttribute["value"]): boolean {
  return value?.type === AST_NODE_TYPES.JSXExpressionContainer ? isLiteral(value.expression) : isLiteral(value);
}

function getImportedName(specifier: TSESTree.ImportClause): string {
  if (specifier.type === AST_NODE_TYPES.ImportDefaultSpecifier) return "default";
  if (specifier.type === AST_NODE_TYPES.ImportNamespaceSpecifier) return "*";
  const { imported } = specifier;
  return imported.type === AST_NODE_TYPES.Identifier ? imported.name : imported.value;
}

function getAttributeName({ name }: TSESTree.JSXAttribute): string {
  return name.type === AST_NODE_TYPES.JSXIdentifier ? name.name : `${name.namespace.name}:${name.name.name}`;
}

function ofKind<Kind extends PreferredApi["kind"]>(preferred: PreferredApi[], kind: Kind) {
  return preferred.filter((preference): preference is Extract<PreferredApi, { kind: Kind }> => preference.kind === kind);
}

export const preferredApis = createRule<Options, MessageIds>({
  name: "preferred-apis",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow APIs the project replaces with its own, such as a wrapper, a prop or a named value.",
    },
    messages: {
      importModule: "Don't import from `{{module}}`. {{use}}",
      importName: "Don't import `{{name}}` from `{{module}}`. {{use}}",
      call: "Don't call `{{call}}`. {{use}}",
      construct: "Don't create `{{name}}` with `new`. {{use}}",
      child: "Don't put `<{{child}}>` directly inside `<{{parent}}>`. {{use}}",
      propLiteral: "Don't pass a literal to the `{{prop}}` prop of `<{{component}}>`. {{use}}",
      argumentLiteral: "Don't pass a literal to `{{call}}`. {{use}}",
    },
    schema: [
      {
        type: "object",
        properties: {
          preferred: {
            type: "array",
            items: {
              oneOf: [
                preferenceSchema("import", { from: text, names: texts }, ["from"]),
                preferenceSchema("call", { calls: texts }, ["calls"]),
                preferenceSchema("construct", { classes: texts }, ["classes"]),
                preferenceSchema("child", { parent: text, child: text }, ["parent", "child"]),
                preferenceSchema("prop-literal", { component: text, prop: text }, ["component", "prop"]),
                preferenceSchema("argument-literal", { calls: texts, argument: { type: "integer", minimum: 0 } }, [
                  "calls",
                ]),
              ],
            },
          },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ preferred }]) {
    if (preferred === undefined) return {};
    const path = normalizePath(relative(context.cwd, context.filename));
    const active = preferred.filter(({ allowedFiles }) => allowedFiles?.some((glob) => matches(glob, path)) !== true);
    const imports = ofKind(active, "import");
    const calls = ofKind(active, "call");
    const constructs = ofKind(active, "construct");
    const children = ofKind(active, "child");
    const propLiterals = ofKind(active, "prop-literal");
    const argumentLiterals = ofKind(active, "argument-literal");

    return {
      ImportDeclaration(node) {
        const module = node.source.value;
        for (const { names, use } of imports.filter(({ from }) => matches(from, module))) {
          if (names === undefined) {
            context.report({ node, messageId: "importModule", data: { module, use } });
            continue;
          }
          for (const specifier of node.specifiers) {
            const name = getImportedName(specifier);
            if (!names.includes(name)) continue;
            context.report({ node: specifier, messageId: "importName", data: { name, module, use } });
          }
        }
      },
      CallExpression(node) {
        const call = getStaticPath(node.callee);
        const restricted = calls.find((preference) => matchesAnyGlob(call, preference.calls));
        if (restricted !== undefined) context.report({ node, messageId: "call", data: { call, use: restricted.use } });
        for (const { calls: patterns, argument = 0, use } of argumentLiterals) {
          const literal = node.arguments[argument];
          if (!matchesAnyGlob(call, patterns) || !isLiteral(literal)) continue;
          context.report({ node: literal, messageId: "argumentLiteral", data: { call, use } });
        }
      },
      NewExpression(node) {
        const name = getStaticPath(node.callee);
        const restricted = constructs.find(({ classes }) => matchesAnyGlob(name, classes));
        if (restricted === undefined) return;
        context.report({ node, messageId: "construct", data: { name, use: restricted.use } });
      },
      JSXElement(node) {
        const parent = getJsxName(node.openingElement.name);
        for (const { child: childPattern, use } of children.filter((preference) => matches(preference.parent, parent))) {
          for (const child of node.children) {
            if (child.type !== AST_NODE_TYPES.JSXElement) continue;
            const name = getJsxName(child.openingElement.name);
            if (!matches(childPattern, name)) continue;
            context.report({ node: child, messageId: "child", data: { child: name, parent, use } });
          }
        }
      },
      JSXAttribute(node) {
        if (!isLiteralValue(node.value)) return;
        const component = getJsxName(node.parent.name);
        const prop = getAttributeName(node);
        const restricted = propLiterals.find((preference) => matches(preference.component, component) && preference.prop === prop);
        if (restricted === undefined) return;
        context.report({ node, messageId: "propLiteral", data: { prop, component, use: restricted.use } });
      },
    };
  },
});
