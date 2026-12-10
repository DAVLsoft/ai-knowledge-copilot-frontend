import eslintJs from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import importX from "eslint-plugin-import-x";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  eslintJs.configs.all,
  ...tseslint.configs.all,
  globalIgnores(["dist", "public/mockServiceWorker.js", "src/components/ui"]),

  {
    files: ["**/*.{js,jsx,ts,tsx}"],

    rules: {
      "import-x/order": [
        "error",
        {
          alphabetize: {
            caseInsensitive: true,
            order: "asc",
          },
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
            "object",
            "type",
          ],
          "newlines-between": "always",
          pathGroups: [{ group: "internal", pattern: "@/**" }],
          pathGroupsExcludedImportTypes: ["builtin"],
        },
      ],
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/prefer-readonly-parameter-types": "off",
      "@typescript-eslint/naming-convention": "off",
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/no-unsafe-type-assertion": "off",
      "@typescript-eslint/strict-void-return": "off",
      "@typescript-eslint/no-misused-promises": "off",
      "@typescript-eslint/max-params": "off",
      "@typescript-eslint/strict-boolean-expressions": "off",
      "@typescript-eslint/no-magic-numbers": "off",
      "@typescript-eslint/no-confusing-void-expression": "off",
      "arrow-body-style": "off",
      "id-length": "off",
      "no-ternary": "off",
      "new-cap": "off",
      "one-var": "off",
      "sort-keys": "off",
      "max-lines-per-function": "off",
      camelcase: "off",
      "@typescript-eslint/no-unused-vars": "error",
      "no-underscore-dangle": "off",
      "max-statements": "off",
      "sort-imports": "off",
      "no-undefined": "off",
    },

    plugins: {
      "import-x": importX,
    },

    extends: [
      eslintJs.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: {
          allowDefaultProject: ["eslint.config.js"],
        },
      },
    },
  },

  {
    files: ["*.config.{js,mjs,cjs,ts,mts,cts}"],

    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ["src/**/*.{jsx,tsx}"],
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    ...jsxA11y.flatConfigs.recommended,
  },
  eslintConfigPrettier,
]);
