import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import sonarjs from 'eslint-plugin-sonarjs';
import globals from 'globals';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const restrictLayers = (files, forbidden) => ({
  files,
  rules: {
    'no-restricted-imports': ['error', { patterns: forbidden }],
  },
});

export default defineConfig(
  { ignores: ['dist', 'node_modules', 'coverage', '.react-router'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: { allowDefaultProject: ['eslint.config.js', 'scripts/*.mjs'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks, sonarjs },
    extends: [jsxA11y.flatConfigs.recommended],
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/strict-boolean-expressions': 'error',
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        { assertionStyle: 'as', objectLiteralTypeAssertions: 'never' },
      ],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      complexity: ['error', 10],
      'max-depth': ['error', 2],
      'sonarjs/cognitive-complexity': ['error', 15],
      'no-nested-ternary': 'error',
      'max-lines': ['warn', 400],
      'no-console': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['src/infrastructure/logger.ts'],
    rules: { 'no-console': 'off' },
  },
  restrictLayers(
    ['src/domain/**'],
    ['react', 'react-dom', '**/app/**', '**/features/**', '**/infrastructure/**', '**/ui/**'],
  ),
  restrictLayers(['src/ui/**'], ['**/app/**', '**/features/**', '**/infrastructure/**']),
  restrictLayers(['src/features/**'], ['**/app/**', '**/infrastructure/**']),
  restrictLayers(
    ['src/shared/**'],
    ['react', '**/app/**', '**/features/**', '**/infrastructure/**', '**/ui/**', '**/domain/**'],
  ),
  {
    files: ['**/*.test.{ts,tsx}', 'src/test/**'],
    languageOptions: { globals: { ...globals.vitest } },
    rules: { 'max-lines': 'off', 'no-restricted-imports': 'off' },
  },
  {
    // Sample data files are long by nature; the line limit is about logic.
    files: ['src/infrastructure/seed/**'],
    rules: { 'max-lines': 'off' },
  },
  {
    files: ['*.config.{js,ts}', 'scripts/**'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Plain JavaScript outside the TypeScript project (and plugins without types): type-aware
    // rules cannot judge these files.
    files: ['eslint.config.js', 'scripts/**'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  prettier,
);
