import { createRequire } from "module";
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

const require = createRequire(import.meta.url);
const babelParser = require("@babel/eslint-parser");

const sharedIgnores = {
  ignores: [
    "dist/**",
    "out/**",
    "build/**",
    "node_modules/**",
    "coverage/**",
    ".agents/**",
    ".obsidian/**",
    "public/sw.js",
    "eslint.config.mjs",
  ],
};

const sharedRules = {
  "no-undef": "off",
  "no-unused-vars": "off",
  "no-empty": ["warn", { allowEmptyCatch: true }],
  "no-extra-boolean-cast": "warn",
  "no-useless-escape": "warn",
  "react-hooks/rules-of-hooks": "error",
  "react-hooks/exhaustive-deps": "warn",
  "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
};

export default [
  sharedIgnores,
  js.configs.recommended,
  {
    files: ["**/*.{ts,mts,js,mjs}"],
    languageOptions: {
      parser: babelParser,
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ["@babel/preset-typescript"],
        },
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: sharedRules,
  },
  {
    files: ["**/*.{tsx,jsx}"],
    languageOptions: {
      parser: babelParser,
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: [
            "@babel/preset-typescript",
            ["@babel/preset-react", { runtime: "automatic" }],
          ],
        },
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: sharedRules,
  },
  {
    files: [
      "src/context/**/*.{ts,tsx}",
      "src/lib/navigation/router.tsx",
      "src/components/ui/**/*.{ts,tsx}",
      "src/components/pwa/PwaRegister.tsx",
      "src/components/groups/groupCategoryUi.tsx",
      "src/components/auth/GenderInterestOnboardingModal.tsx",
      "src/components/chat/ChatMessageItem.tsx",
    ],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/i18n/translations.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/lib/i18n/translations",
              message:
                "Do not import the monolithic 3-language barrel in production code. Use useI18n() from @/context/VesselContext, @/lib/i18n, @/lib/i18n/types, or @/lib/i18n/localize.",
            },
          ],
        },
      ],
    },
  },
];
