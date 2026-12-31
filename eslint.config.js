const { defineConfig, globalIgnores } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const reactNative = require('eslint-plugin-react-native')
const globals = require('globals')

const MISSING_ON_PHONES =
  'Hermes, the engine of iPhone and Android apps, does not have it, so the app crashes.'

module.exports = defineConfig([
  globalIgnores([
    '**/dist/*',
    '.expo/*',
    'ios/*',
    'android/*',
    'web-build/*',
    '**/.rnstorybook/storybook.requires.*',
  ]),
  expoConfig,
  {
    // The tests of the npx command import JSON "with { type: 'json' }", which is
    // newer than the version of JavaScript that the Expo settings read.
    files: ['packages/ui/command/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
    },
  },
  {
    files: ['babel.config.js', 'metro.config.js', 'eslint.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ['**/*.{js,jsx,mjs,ts,tsx}'],
    plugins: {
      'react-native': reactNative,
    },
    languageOptions: {
      globals: reactNative.environments['react-native'].globals,
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: ['apps/preview/tsconfig.json', 'packages/ui/tsconfig.json'],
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
    files: ['packages/ui/src/**/*.{ts,tsx}', 'apps/preview/src/**/*.{ts,tsx}'],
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
])
