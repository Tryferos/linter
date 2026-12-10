import { posix } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";
import { DEFAULT_SOURCE_ROOT, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";
import { getTopLevelFunctions, unwrapExport } from "../../utils/top-level-declarations.ts";

export type TypePlacementOptions = {
  /**
   * Folder to check, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * Folder name that holds type files.
   * @default "types"
   */
  folder?: string;
  /**
   * Folders whose files follow another project's conventions.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
};

type Options = [TypePlacementOptions];
type MessageIds = "typeOutsideFolder" | "codeInTypesFolder";
type TypeDeclaration = TSESTree.TSTypeAliasDeclaration | TSESTree.TSInterfaceDeclaration;

const DEFAULT_FOLDER = "types";
const COMPONENT_NAME = /^[A-Z]/;

function isTypeStatement(statement: TSESTree.ProgramStatement): boolean {
  if (statement.type === AST_NODE_TYPES.ImportDeclaration) return true;
  if (statement.type === AST_NODE_TYPES.ExportNamedDeclaration && statement.exportKind === "type") return true;
  const declaration = unwrapExport(statement);
  return (
    declaration?.type === AST_NODE_TYPES.TSTypeAliasDeclaration ||
    declaration?.type === AST_NODE_TYPES.TSInterfaceDeclaration
  );
}

function getPropsTypeName({ name, params }: { name: string; params: TSESTree.Parameter[] }): string | null {
  const [parameter] = params;
  if (!COMPONENT_NAME.test(name) || parameter === undefined) return null;
  if (parameter.type !== AST_NODE_TYPES.Identifier && parameter.type !== AST_NODE_TYPES.ObjectPattern) return null;
  const reference = parameter.typeAnnotation?.typeAnnotation;
  if (reference?.type !== AST_NODE_TYPES.TSTypeReference) return null;
  return reference.typeName.type === AST_NODE_TYPES.Identifier ? reference.typeName.name : null;
}

function queriedName(name: TSESTree.EntityName | TSESTree.TSImportType): string | undefined {
  if (name.type === AST_NODE_TYPES.Identifier) return name.name;
  return name.type === AST_NODE_TYPES.TSQualifiedName ? queriedName(name.left) : undefined;
}

/** The value a type is read from, as in `typeof X.Type`, `(typeof xs)[number]` or `z.infer<typeof X>`. */
function sourceValue(type: TSESTree.TypeNode): string | undefined {
  if (type.type === AST_NODE_TYPES.TSTypeQuery) return queriedName(type.exprName);
  if (type.type === AST_NODE_TYPES.TSIndexedAccessType) return sourceValue(type.objectType);
  if (type.type !== AST_NODE_TYPES.TSTypeReference || type.typeArguments?.params.length !== 1) return undefined;
  return type.typeArguments.params.map(sourceValue)[0];
}

function isInModuleBlock({ parent }: TypeDeclaration): boolean {
  const container = parent.type === AST_NODE_TYPES.ExportNamedDeclaration ? parent.parent : parent;
  return container.type === AST_NODE_TYPES.TSModuleBlock;
}

export const typePlacement = createRule<Options, MessageIds>({
  name: "type-placement",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description:
        "Require types to live in files of a `types/` folder, except one props type per component in component files.",
    },
    messages: {
      typeOutsideFolder:
        "Move type `{{name}}` to a file in a `{{folder}}/` folder. Outside it, a file declares only types read from its own values, and a `.tsx` file the props type of each of its components.",
      codeInTypesFolder: "Files in `{{folder}}/` hold only types. Move this code out of `{{file}}`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          folder: { type: "string", minLength: 1 },
          ignoredFolders: foldersSchema,
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(
    context,
    [{ sourceRoot = DEFAULT_SOURCE_ROOT, folder = DEFAULT_FOLDER, ignoredFolders = DEFAULT_IGNORED_FOLDERS }],
  ) {
    const { cwd, filename } = context;
    const path = getSourcePath({ cwd, filename, sourceRoot });
    if (path === null || path.endsWith(".d.ts") || isInFolder(path, ignoredFolders)) return {};

    if (posix.dirname(path).split("/").includes(folder)) {
      return {
        Program({ body }) {
          for (const statement of body.filter((node) => !isTypeStatement(node))) {
            context.report({ node: statement, messageId: "codeInTypesFolder", data: { folder, file: posix.basename(path) } });
          }
        },
      };
    }

    const isComponentFile = path.endsWith(".tsx");
    let propsTypes = new Set<string | null>();

    function isDerived(node: TypeDeclaration): boolean {
      if (node.type !== AST_NODE_TYPES.TSTypeAliasDeclaration) return false;
      const source = sourceValue(node.typeAnnotation);
      return context.sourceCode.ast.body.some((statement) => {
        const declaration = unwrapExport(statement);
        if (declaration === null || declaration.type === AST_NODE_TYPES.ImportDeclaration) return false;
        return context.sourceCode.getDeclaredVariables(declaration).some(({ name }) => name === source);
      });
    }

    function check(node: TypeDeclaration): void {
      if (isInModuleBlock(node) || propsTypes.has(node.id.name) || isDerived(node)) return;
      context.report({ node: node.id, messageId: "typeOutsideFolder", data: { name: node.id.name, folder } });
    }

    return {
      Program({ body }) {
        if (isComponentFile) propsTypes = new Set(body.flatMap(getTopLevelFunctions).map(getPropsTypeName));
      },
      TSTypeAliasDeclaration: check,
      TSInterfaceDeclaration: check,
    };
  },
});
