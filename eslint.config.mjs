import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

// Scope: the application source of the final build. Tests, the PA#3 mock, the PA#2 prototype
// and the lecturer's checker are not linted (HARNESS.md, section 2, says why).
export default [
  {
    ...js.configs.recommended,
    files: [
      'client/src/**/*.{js,jsx}',
      'client/vite.config.js',
      'server/src/**/*.{js,mjs}',
      'eslint.config.mjs',
    ],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['client/src/**/*.{js,jsx}'],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['server/src/**/*.{js,mjs}', 'client/vite.config.js', 'eslint.config.mjs'],
    languageOptions: { globals: globals.node },
  },
];
