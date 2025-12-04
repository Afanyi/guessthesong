import js from "@eslint/js";
import ts from "typescript-eslint";

export default [
    {
        ignores: ["node_modules/**", "dist/**"],
    },
    js.configs.recommended,
    ...ts.configs.recommended,
    {
        languageOptions: {
            parserOptions: {
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
];
