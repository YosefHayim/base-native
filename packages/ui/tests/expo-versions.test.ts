import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { satisfies } from 'semver'
import { expect, test } from 'vitest'

interface NewExpoApp {
  expo: string
  versions: Record<string, string>
}

interface KitDetails {
  peerDependencies: Record<string, string>
}

// What a new app gets from expo-template-blank-typescript and expo install.
const NEW_EXPO_APPS: NewExpoApp[] = [
  {
    // An app that was made when Expo 55 came out.
    expo: '55, as its first template made it,',
    versions: {
      react: '19.2.0',
      'react-native': '0.83.1',
      'react-native-svg': '15.15.3',
    },
  },
  {
    expo: '55',
    versions: {
      react: '19.2.0',
      'react-native': '0.83.10',
      'react-native-svg': '15.15.3',
    },
  },
  {
    expo: '56',
    versions: {
      react: '19.2.3',
      'react-native': '0.85.3',
      'react-native-svg': '15.15.4',
    },
  },
  {
    expo: '57',
    versions: {
      react: '19.2.3',
      'react-native': '0.86.3',
      'react-native-svg': '15.15.4',
    },
  },
  {
    expo: '58',
    versions: {
      react: '19.3.0',
      'react-native': '0.88.2',
      'react-native-svg': '15.16.0',
    },
  },
  {
    // "npx create-expo-app --template default@sdk-59" still brings these.
    expo: '59, as its first template makes it,',
    versions: {
      react: '19.3.0',
      'react-native': '0.89.0',
      'react-native-svg': '15.16.2',
    },
  },
  {
    expo: '59',
    versions: {
      react: '19.3.0',
      'react-native': '0.89.1',
      'react-native-svg': '15.16.2',
    },
  },
]

const kitFile = new URL('../package.json', import.meta.url)
const kit: KitDetails = JSON.parse(readFileSync(kitFile, 'utf8'))

test.each(NEW_EXPO_APPS)(
  'a new Expo $expo app installs the kit without a version conflict',
  function fitsNewExpoApp({ versions }) {
    const conflicts = Object.entries(kit.peerDependencies).filter(
      function isConflict([packageName, range]) {
        const installedVersion = versions[packageName] ?? ''

        return satisfies(installedVersion, range) == false
      },
    )

    expect(conflicts).toEqual([])
  },
)

test('the kit never brings its own copy of a package with native code', function leavesNativeCodeToTheApp() {
  expect(kit.peerDependencies).toHaveProperty('react-native-svg')
  expect(kit).not.toHaveProperty('dependencies')
})
