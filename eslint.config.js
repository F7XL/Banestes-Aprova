import js from '@eslint/js';
import globals from 'globals';

// Lightweight lint: syntax plus recommended rules that already pass on the
// current tree, including src/App.jsx. Rules that would require source churn
// during the parallel App.jsx refactor stay off until that work lands.
export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**'],
  },
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': 'off',
      'no-empty': 'off',
      'no-useless-escape': 'off',
      'no-unexpected-multiline': 'off',
      'no-extra-boolean-cast': 'off',
    },
  },
];
