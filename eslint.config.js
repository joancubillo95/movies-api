import globals from "globals"
import js from "@eslint/js"

export default [
    { ignores: ["node_modules/**", "coverage/**"] },
    js.configs.recommended,
    {
        files: ["**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: { ...globals.node }
        },
        rules: {
            "no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrors: "none" }],
            eqeqeq: ["error", "always"],
            "prefer-const": "error",
            "no-var": "error"
        }
    }
]