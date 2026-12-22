import type { RuleContext, RuleListener, RuleMetaData, RuleModule } from "@typescript-eslint/utils/ts-eslint";

const DOCS_URL = "https://github.com/Tryferos/linter/blob/main/packages/linter/src/rules";

export type RuleCategory =
  | "types"
  | "naming"
  | "maintaining"
  | "meta"
  | "components"
  | "models"
  | "structure"
  | "design-system"
  | "explicit-behavior"
  | "named-values"
  | "modern-syntax"
  | "modular-code"
  | "react-effects"
  | "tests";

export interface TstrRuleDocs {
  /** Intent preset that enables the rule. */
  category: RuleCategory;
  /** Rule needs TS type information. Type-aware rules are ESLint-only (oxlint JS plugins get no type info). */
  requiresTypeChecking?: boolean;
}

interface RuleDefinition<Options extends readonly unknown[], MessageIds extends string> {
  name: string;
  meta: Omit<RuleMetaData<MessageIds, TstrRuleDocs, Options>, "docs"> & {
    docs: TstrRuleDocs & { description: string };
  };
  defaultOptions: Options;
  create: (context: Readonly<RuleContext<MessageIds, Options>>, options: Options) => RuleListener;
}

export type TstrRule<Options extends readonly unknown[], MessageIds extends string> = RuleModule<
  MessageIds,
  Options,
  TstrRuleDocs
> & { name: string };

/** Like typescript-eslint's `RuleCreator`, whose package needs ESLint installed even in projects that only use oxlint. */
export function createRule<Options extends readonly unknown[], MessageIds extends string>({
  name,
  meta,
  defaultOptions,
  create,
}: RuleDefinition<Options, MessageIds>): TstrRule<Options, MessageIds> {
  return {
    name,
    meta: { ...meta, docs: { ...meta.docs, url: `${DOCS_URL}/${name}/${name}.md` } },
    // oxlint-disable-next-line typescript/no-deprecated -- the type of a rule still requires it
    defaultOptions,
    create: (context) => create(context, context.options.length === 0 ? defaultOptions : context.options),
  };
}
