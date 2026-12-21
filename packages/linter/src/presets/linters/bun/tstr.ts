import type { TstrOptions } from "../../tstr.ts";
import { strictTypes } from "../oxlint/strict-types.ts";
import { buildConfig } from "../oxlint/config.ts";

export type { TstrOptions };
export type { DesignSystemOptions } from "../../design-system.ts";

function bunStrictTypes() {
  const preset = strictTypes();
  const rules = { ...preset.rules };
  delete rules["typescript/no-unsafe-class-instance-assignment"];
  return { ...preset, rules };
}

export function tstr(options: TstrOptions = {}): object {
  return buildConfig({ ...options, strictTypes: options.strictTypes ?? true, effect: false }, bunStrictTypes);
}

export default tstr;
