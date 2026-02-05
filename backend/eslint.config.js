import js from "@eslint/js";
import ts from "typescript-eslint";

export default [
    {
        ignores: ["node_modules/**", "dist/**", "eslint.config.js"],
    },
    js.configs.recommended,
    ...ts.configs.recommended,
    ...ts.configs.strictTypeChecked,
    {
        files: ["src/**/*.ts"],
        languageOptions: {
            parserOptions: {
                tsconfigRootDir: import.meta.dirname,
                projectService: true, // required for type-aware linting
            },
        },
    },
];
