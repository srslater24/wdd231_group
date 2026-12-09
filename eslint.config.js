import js from '@eslint/js';
import globals from 'globals';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
  // 1. Tell ESLint to ignore your build folder
  { ignores: ['dist'] },

  // 2. Set up configurations for your JS files
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser, // Allows window, document, etc.
        ...globals.es2021,
      },
    },
    rules: {
      ...js.configs.recommended.rules, // Basic JS error checking
      'no-unused-vars': 'warn', // Warns you about unused variables
      'no-console': 'off', // Allows console.log statements
    },
  },

  // 3. Keep Prettier at the bottom to turn off formatting conflicts
  eslintConfigPrettier,
];
