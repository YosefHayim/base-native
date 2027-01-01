const { defineConfig, globalIgnores } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const reactNative = require('eslint-plugin-react-native')
const globals = require('globals')

const MISSING_ON_PHONES =
  'Hermes, the engine of iPhone and Android apps, does not have it, so the app crashes.'

const CODE_FILES = '**/*.{js,jsx,mjs,cjs,ts,tsx}'

// A command writes these, so nobody can make them shorter.
const WRITTEN_LONG_FILES = [
  'apps/website/public/english-words.ts',
  'apps/website/src/docs/catalogue/card-picture-loaders.ts',
  'apps/website/src/docs/catalogue/catalogue-card-pictures.ts',
  'apps/website/src/docs/catalogue/catalogue-playgrounds.ts',
  'apps/website/src/front-page/wall-loaders.ts',
]

module.exports = defineConfig([
  globalIgnores([
    '**/dist/*',
    '.expo/*',
    'ios/*',
    'android/*',
    'web-build/*',
    '**/.rnstorybook/storybook.requires.*',
    // Other checkouts of this repository, which have their own checks.
    '.worktrees/**',
  ]),
  expoConfig,
  {
    files: ['babel.config.js', 'metro.config.js', 'eslint.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      'react-native': reactNative,
    },
    languageOptions: {
      globals: reactNative.environments['react-native'].globals,
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: ['apps/website/tsconfig.json', 'packages/ui/tsconfig.json'],
        },
      },
    },
    rules: {
      // The repo uses == on purpose. Biome noDoubleEquals is off for the same reason.
      eqeqeq: 'off',
      'react-native/no-unused-styles': 'error',
      'react-native/split-platform-components': 'error',
      'react-native/no-inline-styles': 'error',
      'react-native/no-color-literals': 'error',
      'react-native/no-raw-text': 'error',
      'react-native/no-single-element-style-arrays': 'error',
    },
  },
  {
    // This code also runs on phones. Tests and stories run in Node and a browser.
    files: ['packages/ui/src/**/*.{ts,tsx}', 'apps/website/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', '**/*.stories.tsx'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          property: 'toSorted',
          message:
            'Hermes, the engine of iPhone and Android apps, does not have it, so the app crashes. Write [...list].sort() instead.',
        },
        { object: 'Array', property: 'fromAsync', message: MISSING_ON_PHONES },
        { object: 'Intl', property: 'ListFormat', message: MISSING_ON_PHONES },
        { object: 'Intl', property: 'PluralRules', message: MISSING_ON_PHONES },
        {
          object: 'Intl',
          property: 'RelativeTimeFormat',
          message: MISSING_ON_PHONES,
        },
        { property: 'formatRange', message: MISSING_ON_PHONES },
      ],
    },
  },
  // Older code that breaks one of the rules below is listed in
  // eslint-suppressions.json, and only new mistakes fail.
  {
    // A junior developer understands every line on the first read.
    files: [CODE_FILES],
    ignores: ['**/*.test.*', '**/*.stories.tsx'],
    rules: {
      curly: ['error', 'all'],
      'max-params': ['error', 3],
      'no-bitwise': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ArrowFunctionExpression',
          message: 'Write a named function, also for a callback.',
        },
        {
          selector: 'Literal[regex]',
          message: 'Write the check in words, without a regular expression.',
        },
      ],
      'no-ternary': 'error',
    },
  },
  {
    // The squares of a QR code are bits, and its standard is written with them.
    files: ['packages/ui/src/media/qr-code.tsx'],
    rules: {
      'no-bitwise': 'off',
    },
  },
  {
    files: [CODE_FILES],
    ignores: WRITTEN_LONG_FILES,
    rules: {
      'max-lines': ['error', 250],
    },
  },
])
