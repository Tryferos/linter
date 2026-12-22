import { classesToComponent } from "./classes-to-component/classes-to-component.ts";
import { cognitiveComplexity } from "./cognitive-complexity/cognitive-complexity.ts";
import { concernFolderSize } from "./concern-folder-size/concern-folder-size.ts";
import { fileKindPlacement } from "./file-kind-placement/file-kind-placement.ts";
import { iconButtonTooltip } from "./icon-button-tooltip/icon-button-tooltip.ts";
import { iconSizeClasses } from "./icon-size-classes/icon-size-classes.ts";
import { identifierCasing } from "./identifier-casing/identifier-casing.ts";
import { kindFileNames } from "./kind-file-names/kind-file-names.ts";
import { listItemChildren } from "./list-item-children/list-item-children.ts";
import { listenerTeardown } from "./listener-teardown/listener-teardown.ts";
import { mainComponentFirst } from "./main-component-first/main-component-first.ts";
import { moduleBoundaries } from "./module-boundaries/module-boundaries.ts";
import { modelNamespaceImport } from "./model-namespace-import/model-namespace-import.ts";
import { namedConditions } from "./named-conditions/named-conditions.ts";
import { noAccumulatingSpread } from "./no-accumulating-spread/no-accumulating-spread.ts";
import { noAnonymousDefaultExport } from "./no-anonymous-default-export/no-anonymous-default-export.ts";
import { noBarrelFile } from "./no-barrel-file/no-barrel-file.ts";
import { noConsole } from "./no-console/no-console.ts";
import { noDuplicateSiblingKeys } from "./no-duplicate-sibling-keys/no-duplicate-sibling-keys.ts";
import { noElseAfterGuard } from "./no-else-after-guard/no-else-after-guard.ts";
import { noEnum } from "./no-enum/no-enum.ts";
import { noHollowTests } from "./no-hollow-tests/no-hollow-tests.ts";
import { noHookImports } from "./no-hook-imports/no-hook-imports.ts";
import { noImportCycle } from "./no-import-cycle/no-import-cycle.ts";
import { noInlineTypeOperators } from "./no-inline-type-operators/no-inline-type-operators.ts";
import { noLiteralComparison } from "./no-literal-comparison/no-literal-comparison.ts";
import { noLiteralDuration } from "./no-literal-duration/no-literal-duration.ts";
import { noLiteralHttpStatus } from "./no-literal-http-status/no-literal-http-status.ts";
import { noLiteralOffset } from "./no-literal-offset/no-literal-offset.ts";
import { noModelClasses } from "./no-model-classes/no-model-classes.ts";
import { noParamMutation } from "./no-param-mutation/no-param-mutation.ts";
import { noProcessEnv } from "./no-process-env/no-process-env.ts";
import { noRedundantComments } from "./no-redundant-comments/no-redundant-comments.ts";
import { noRestrictedEffectCalls } from "./no-restricted-effect-calls/no-restricted-effect-calls.ts";
import { noSilentCatch } from "./no-silent-catch/no-silent-catch.ts";
import { noSideEffectImports } from "./no-side-effect-imports/no-side-effect-imports.ts";
import { noRawFetch } from "./no-raw-fetch/no-raw-fetch.ts";
import { noSwallowedError } from "./no-swallowed-error/no-swallowed-error.ts";
import { noTypeCasts } from "./no-type-casts/no-type-casts.ts";
import { noUnjustifiedDisable } from "./no-unjustified-disable/no-unjustified-disable.ts";
import { noUnvalidatedJson } from "./no-unvalidated-json/no-unvalidated-json.ts";
import { noUtilityTypes } from "./no-utility-types/no-utility-types.ts";
import { preferUiPrimitives } from "./prefer-ui-primitives/prefer-ui-primitives.ts";
import { preferredApis } from "./preferred-apis/preferred-apis.ts";
import { propsAboveComponent } from "./props-above-component/props-above-component.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules/root-config-without-rules.ts";
import { sharedComponentNames } from "./shared-component-names/shared-component-names.ts";
import { singleUseFileGrouping } from "./single-use-file-grouping/single-use-file-grouping.ts";
import { typePlacement } from "./type-placement/type-placement.ts";

export const rules = {
  "classes-to-component": classesToComponent,
  "cognitive-complexity": cognitiveComplexity,
  "concern-folder-size": concernFolderSize,
  "file-kind-placement": fileKindPlacement,
  "icon-button-tooltip": iconButtonTooltip,
  "icon-size-classes": iconSizeClasses,
  "identifier-casing": identifierCasing,
  "kind-file-names": kindFileNames,
  "list-item-children": listItemChildren,
  "listener-teardown": listenerTeardown,
  "main-component-first": mainComponentFirst,
  "model-namespace-import": modelNamespaceImport,
  "module-boundaries": moduleBoundaries,
  "named-conditions": namedConditions,
  "no-accumulating-spread": noAccumulatingSpread,
  "no-anonymous-default-export": noAnonymousDefaultExport,
  "no-barrel-file": noBarrelFile,
  "no-console": noConsole,
  "no-duplicate-sibling-keys": noDuplicateSiblingKeys,
  "no-else-after-guard": noElseAfterGuard,
  "no-enum": noEnum,
  "no-hollow-tests": noHollowTests,
  "no-hook-imports": noHookImports,
  "no-import-cycle": noImportCycle,
  "no-inline-type-operators": noInlineTypeOperators,
  "no-literal-comparison": noLiteralComparison,
  "no-literal-duration": noLiteralDuration,
  "no-literal-http-status": noLiteralHttpStatus,
  "no-literal-offset": noLiteralOffset,
  "no-model-classes": noModelClasses,
  "no-param-mutation": noParamMutation,
  "no-process-env": noProcessEnv,
  "no-raw-fetch": noRawFetch,
  "no-redundant-comments": noRedundantComments,
  "no-restricted-effect-calls": noRestrictedEffectCalls,
  "no-side-effect-imports": noSideEffectImports,
  "no-silent-catch": noSilentCatch,
  "no-swallowed-error": noSwallowedError,
  "no-type-casts": noTypeCasts,
  "no-unjustified-disable": noUnjustifiedDisable,
  "no-unvalidated-json": noUnvalidatedJson,
  "no-utility-types": noUtilityTypes,
  "prefer-ui-primitives": preferUiPrimitives,
  "preferred-apis": preferredApis,
  "props-above-component": propsAboveComponent,
  "root-config-without-rules": rootConfigWithoutRules,
  "shared-component-names": sharedComponentNames,
  "single-use-file-grouping": singleUseFileGrouping,
  "type-placement": typePlacement,
};
