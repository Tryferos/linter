import type { NodePath } from "@babel/core";
import type { Ignorer } from "@stryker-mutator/api/ignore";
import { declareValuePlugin, PluginKind } from "@stryker-mutator/api/plugin";

const METADATA_KEYS = new Set(["name", "meta"]);
const META_REASON = "Rule metadata is declarative; the case coverage checks guard it.";
const NO_OPTIONS_REASON = "An option-less rule passes `[]` only because RuleCreator requires it.";

function isCreateRuleArgument(path: NodePath): boolean {
  const call = path.parentPath?.parentPath?.node;
  return call?.type === "CallExpression" && call.callee.type === "Identifier" && call.callee.name === "createRule";
}

const ruleMetaIgnorer: Ignorer = {
  shouldIgnore(path: NodePath) {
    if (!path.isObjectProperty() || path.node.key.type !== "Identifier" || !isCreateRuleArgument(path)) return undefined;
    const { key, value } = path.node;
    if (METADATA_KEYS.has(key.name)) return META_REASON;
    const isEmptyArray = value.type === "ArrayExpression" && value.elements.length === 0;
    if (key.name === "defaultOptions" && isEmptyArray) return NO_OPTIONS_REASON;
    return undefined;
  },
};

export const strykerPlugins = [declareValuePlugin(PluginKind.Ignore, "rule-meta", ruleMetaIgnorer)];
