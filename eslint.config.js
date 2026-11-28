import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const commonRestrictions = [
  { group: ['@/*'], message: 'Use relative imports inside the package.' },
  { group: ['i18next', 'react-i18next'], message: 'Text comes from props or MyUIProvider.' },
];

const restrictImports = (files, patterns) => ({
  files: [files],
  rules: {
    'no-restricted-imports': ['error', { patterns: [...commonRestrictions, ...patterns] }],
  },
});

// Mirrors Lyra's client/.eslintrc.json, in flat-config form.
export default tseslint.config(
  { ignores: ['dist', 'storybook-static', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  react.configs.flat.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    files: ['**/*.{ts,tsx,js,mjs,cjs}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks, 'simple-import-sort': simpleImportSort },
    settings: { react: { version: '19' } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'arrow-body-style': ['error', 'as-needed'],
      'prefer-arrow-callback': 'error',
      quotes: ['error', 'single', { avoidEscape: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
          message: 'No hex colors in components. Use theme tokens.',
        },
      ],
    },
  },
  // Web and native never import each other; core depends on neither.
  restrictImports('src/core/**/*.{ts,tsx}', [
    {
      group: ['@mui/*', '@emotion/*', 'react-dom', 'react-router-dom'],
      message: 'Core is UI-free.',
    },
    { group: ['react-native', 'react-native*', '@expo/*'], message: 'Core is UI-free.' },
    { group: ['**/web/**', '**/native/**'], message: 'Core depends on neither platform.' },
  ]),
  restrictImports('src/web/**/*.{ts,tsx}', [
    { group: ['react-native', 'react-native*', '@expo/*'], message: 'Web code only.' },
    { group: ['**/native/**'], message: 'Web must not depend on native.' },
  ]),
  restrictImports('src/native/**/*.{ts,tsx}', [
    {
      group: ['@mui/*', '@emotion/*', 'react-dom', 'react-router-dom'],
      message: 'Native code only.',
    },
    { group: ['framer-motion', '**/web/**'], message: 'Native must not depend on web.' },
  ]),
  {
    // The theme layers are the places allowed to define colors.
    files: [
      'src/core/theme/**/*.ts',
      'src/web/theme/**/*.{ts,tsx}',
      'src/native/theme/**/*.{ts,tsx}',
    ],
    rules: { 'no-restricted-syntax': 'off' },
  },
  prettier
);
