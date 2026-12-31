import { readFileSync } from 'node:fs'

// What a new app needs besides its kit. The versions belong together: they are
// the ones that Expo 58 asks for, so change them together.
const DEPENDENCIES = {
  '@expo/metro-runtime': '~58.0.19',
  '@expo/ui': '~58.2.1',
  expo: '~58.1.5',
  'expo-constants': '~58.0.16',
  'expo-linking': '~58.0.18',
  'expo-router': '~58.1.2',
  'expo-status-bar': '~58.0.6',
  'expo-symbols': '~58.0.5',
  react: '19.3.0',
  'react-dom': '19.3.0',
  'react-native': '0.88.2',
  'react-native-gesture-handler': '~3.3.0',
  'react-native-reanimated': '4.7.1',
  'react-native-safe-area-context': '~5.11.1',
  'react-native-screens': '~4.31.0',
  'react-native-svg': '15.16.0',
  'react-native-web': '~0.21.4',
  'react-native-worklets': '0.13.3',
}

const HAPTICS_VERSION = '~58.0.8'

const DEV_DEPENDENCIES = {
  '@types/react': '~19.3.0',
  typescript: '~6.0.3',
}

/**
 * @import { KitSettings } from './kit-code.mjs'
 */

/** @type {{ version: string }} */
const kitPackage = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
)

/**
 * @param {object} newApp
 * @param {string} newApp.appName
 * @param {string} newApp.code
 * @param {KitSettings} newApp.settings
 * @param {string} newApp.packageManager
 */
export function listNewAppFiles({ appName, code, settings, packageManager }) {
  const slug = writeSlug(appName)
  /** @type {{ [packageName: string]: string }} */
  const dependencies = {
    ...DEPENDENCIES,
    touchmade: `^${kitPackage.version}`,
  }

  if (settings.vibration == 'on') {
    dependencies['expo-haptics'] = HAPTICS_VERSION
  }

  const files = [
    {
      path: 'package.json',
      content: writeJson({
        name: slug,
        version: '1.0.0',
        private: true,
        main: 'expo-router/entry',
        scripts: {
          start: 'expo start',
          android: 'expo start --android',
          ios: 'expo start --ios',
          web: 'expo start --web',
          typecheck: 'tsc --noEmit',
        },
        dependencies,
        devDependencies: DEV_DEPENDENCIES,
      }),
    },
    {
      path: 'app.json',
      content: writeJson({
        expo: {
          name: appName,
          slug,
          scheme: slug,
          version: '1.0.0',
          orientation: 'portrait',
          userInterfaceStyle: 'automatic',
          web: { output: 'single' },
          plugins: ['expo-router'],
        },
      }),
    },
    {
      path: 'tsconfig.json',
      content: writeJson({
        extends: 'expo/tsconfig.base',
        compilerOptions: { strict: true },
        include: ['**/*.ts', '**/*.tsx', '.expo/types/**/*.ts'],
      }),
    },
    { path: '.gitignore', content: GIT_IGNORE },
    { path: 'README.md', content: writeReadme(appName, code) },
  ]

  // Expo reads the packages from a folder, which the newer Yarn has to be told.
  if (packageManager == 'yarn') {
    files.push({ path: '.yarnrc.yml', content: 'nodeLinker: node-modules\n' })
  }

  return files
}

const SLUG_LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'

// "My Shop" becomes my-shop. A name without one of these letters gets my-app.
/** @param {string} appName */
export function writeSlug(appName) {
  const letters = [...appName.toLowerCase()].map(function keepLetter(letter) {
    if (SLUG_LETTERS.includes(letter)) {
      return letter
    }

    return ' '
  })
  const words = letters
    .join('')
    .split(' ')
    .filter(function hasLetters(word) {
      return word != ''
    })

  const [firstWord] = words

  if (firstWord == null) {
    return 'my-app'
  }

  // The address of an app on the phone can't start with a number.
  if ('0123456789'.includes(firstWord.slice(0, 1))) {
    words.unshift('app')
  }

  return words.join('-')
}

/** @param {{ [field: string]: unknown }} details */
function writeJson(details) {
  return `${JSON.stringify(details, null, 2)}\n`
}

const GIT_IGNORE = `node_modules/
.expo/
dist/
/ios
/android
expo-env.d.ts
.env*.local
.DS_Store
`

/**
 * @param {string} appName
 * @param {string} code
 */
function writeReadme(appName, code) {
  return `# ${appName}

Made with [Touchmade](https://touchmade.dev). Start it with \`npx expo start\`.

| Folder | What is in it |
| --- | --- |
| \`app\` | The addresses of the screens, with Expo Router |
| \`kit/data\` | One file for every screen. Ask your own server here, and nothing else has to change |
| \`kit/screens\` | The screens, and what their buttons open |
| \`kit/pieces\` | The components you picked, in use |
| \`kit/app-design.tsx\` | Your color, corners, font and movement |
| \`components/ui\` | The components themselves. They are yours to change |

Open your choices again: https://touchmade.dev/design?kit=${code}
`
}
