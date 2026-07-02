// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";
import tsPlugin from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import reactHooks from 'eslint-plugin-react-hooks'

export default [{
  files: ['src/**/*.ts', 'src/**/*.tsx'],
  languageOptions: {
    parser: tsParser,
    parserOptions: {
      project: './tsconfig.json',
      tsconfigRootDir: import.meta.dirname,
    },
  },
  plugins: {
    '@typescript-eslint': tsPlugin,
    'react-hooks': reactHooks,
  },
  rules: {
    ...tsPlugin.configs['recommended-type-checked'].rules,
    ...reactHooks.configs.recommended.rules,
    'no-restricted-globals': ['error', { name: 'Date', message: 'Use Temporal API instead of Date.' }],
    'no-restricted-syntax': [
      'error',
      {
        selector: 'NewExpression[callee.name="Date"]',
        message: 'Use Temporal API instead of new Date().',
      },
    ],
  },
}, ...storybook.configs["flat/recommended"]];
