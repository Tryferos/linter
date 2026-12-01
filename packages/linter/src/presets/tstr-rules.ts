import { rules } from "../rules/index.ts";
import type { ErrorRules } from "./error-rules.ts";

export const tstrRules: ErrorRules = Object.fromEntries(Object.keys(rules).map((name) => [`tstr/${name}`, "error"]));
