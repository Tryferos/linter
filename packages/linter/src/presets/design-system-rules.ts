import { categoryRules } from "./category-rules.ts";
import type { ErrorRules } from "./error-rules.ts";

export const designSystemRules: ErrorRules = {
  "shadcn/no-restyle": "error",
  "shadcn/no-raw-colors": "error",
  "shadcn/no-arbitrary-values": "error",
  "shadcn/no-inline-styles": "error",
  "shadcn/no-unknown-classes": "error",
  "shadcn/require-static-classes": "error",
  ...categoryRules("design-system"),
};
