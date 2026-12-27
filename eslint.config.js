const { defineConfig, globalIgnores } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const reactNative = require('eslint-plugin-react-native')
const globals = require('globals')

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
])
