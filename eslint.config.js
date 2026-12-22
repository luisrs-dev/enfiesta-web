import astro from "eslint-plugin-astro";
import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended.map((rule) => ({ ...rule, files: ["**/*.ts"] })),
  ...astro.configs.recommended,
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
];
