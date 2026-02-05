import js from "@eslint/js";
import ts from "typescript-eslint";

export default [
    {
        ignores: ["node_modules/**", "dist/**"],
    },
    js.configs.recommended,
    ...ts.configs.recommended,
    // Not enabling strict type-checked rules yet - too many errors right now
    // ...ts.configs.strictTypeChecked,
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
