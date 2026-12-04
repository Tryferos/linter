import type { PresetRules } from "../preset-rules.ts";

export const reactCompilerRules: PresetRules = {
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "react",
          importNames: ["useMemo", "useCallback", "memo"],
          message: "The React Compiler memoizes this. Write the plain value.",
        },
      ],
    },
  ],
};
