import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      // Dead imports and variables fail lint instead of piling up.
      // Catches a helper used without its import (JSX components are checked by react/jsx-no-undef).
      "no-undef": "error",
      "no-unused-vars": ["error", { varsIgnorePattern: "^_", args: "none", ignoreRestSiblings: true }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
