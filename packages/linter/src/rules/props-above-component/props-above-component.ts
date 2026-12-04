import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { DEFAULT_COMPONENT_FOLDERS, getMainComponentName, isComponentFile } from "../../utils/component-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema } from "../../utils/folders.ts";
import { getTopLevelFunctions, unwrapExport } from "../../utils/top-level-declarations.ts";

const COMPONENT_NAME = /^[A-Z]/;

export type PropsAboveComponentOptions = {
  /**
   * Folders whose `.tsx` files are checked.
   * @default ["components"]
   */
  componentFolders?: string[];
  /**
   * Folders to skip.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
};

type Options = [PropsAboveComponentOptions];
type MessageIds = "destructure" | "namedType" | "typeAbove";

function getTypeAliasName(statement: TSESTree.ProgramStatement | undefined): string | null {
  if (statement === undefined) return null;
  const declaration = unwrapExport(statement);
  return declaration?.type === AST_NODE_TYPES.TSTypeAliasDeclaration ? declaration.id.name : null;
}

function getReferencedTypeName(parameter: TSESTree.ObjectPattern): string | null {
  const annotation = parameter.typeAnnotation?.typeAnnotation;
  if (annotation?.type !== AST_NODE_TYPES.TSTypeReference) return null;
  return annotation.typeName.type === AST_NODE_TYPES.Identifier ? annotation.typeName.name : null;
}

export const propsAboveComponent = createRule<Options, MessageIds>({
  name: "props-above-component",
  meta: {
    type: "suggestion",
    docs: {
      category: "components",
      description: "Require destructured component props with a named type declared directly above the component.",
    },
    messages: {
      destructure: "Destructure the props of `{{component}}`: `function {{component}}({ a, b }: {{props}})`.",
      namedType:
        "Type the props of `{{component}}` with a type named `{{props}}`. The file's main component uses `Props`; other components use `<Name>Props`.",
      typeAbove: "Declare type `{{props}}` directly above `{{component}}`, with nothing in between.",
    },
    schema: [
      {
        type: "object",
        properties: { componentFolders: foldersSchema, ignoredFolders: foldersSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ componentFolders: DEFAULT_COMPONENT_FOLDERS, ignoredFolders: DEFAULT_IGNORED_FOLDERS }],
  create(context, [{ componentFolders = DEFAULT_COMPONENT_FOLDERS, ignoredFolders = DEFAULT_IGNORED_FOLDERS }]) {
    if (!isComponentFile(context.filename, { componentFolders, ignoredFolders })) return {};
    const mainComponent = getMainComponentName(context.filename);

    return {
      Program({ body }) {
        const typeAliasNames = new Set(body.map(getTypeAliasName));

        body.forEach((statement, index) => {
          const typeNameAbove = getTypeAliasName(body[index - 1]);

          for (const { name: component, params } of getTopLevelFunctions(statement)) {
            const [parameter] = params;
            if (parameter === undefined || !COMPONENT_NAME.test(component)) continue;
            const props = component === mainComponent ? "Props" : `${component}Props`;
            const data = { component, props };

            if (parameter.type !== AST_NODE_TYPES.ObjectPattern) {
              context.report({ node: parameter, messageId: "destructure", data });
            } else if (getReferencedTypeName(parameter) !== props) {
              context.report({ node: parameter, messageId: "namedType", data });
            } else if (typeAliasNames.has(props) && typeNameAbove !== props) {
              context.report({ node: statement, messageId: "typeAbove", data });
            }
          }
        });
      },
    };
  },
});
