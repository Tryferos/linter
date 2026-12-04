import type { PresetRules } from "../utils/preset-rules.ts";

/**
 * WHAT: Bans `useMemo`, `useCallback` and `memo` imports from React.
 *
 * WHY: The React Compiler memoizes by itself, so manual memoization only adds noise and dependency arrays to get
 * wrong.
 */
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
