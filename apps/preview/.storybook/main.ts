import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-native-web-vite'
import type { Alias, AliasOptions } from 'vite'

function readAlias(pair: [string, string]): Alias {
  const find = pair[0]
  const replacement = pair[1]

  return { find, replacement }
}

function listAliases(aliases: AliasOptions | undefined): Alias[] {
  const isMissing = aliases == null

  if (isMissing) {
    return []
  }

  const isList = Array.isArray(aliases)

  if (isList) {
    return [...aliases]
  }

  const pairs = Object.entries(aliases)

  return pairs.map(readAlias)
}

function isReactNativeAlias(alias: Alias) {
  return alias.find == 'react-native'
}

function dropReactNativeAlias(alias: Alias) {
  const isReactNative = isReactNativeAlias(alias)

  return isReactNative == false
}

const config: StorybookConfig = {
  stories: ['../src/stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      modulesToTranspile: ['react-native-svg'],
    },
  },
  async viteFinal(builtConfig) {
    const shimPath = fileURLToPath(
      new URL('./react-native-web-shim.mjs', import.meta.url),
    )
    const assetsRegistryPath = fileURLToPath(
      new URL('./assets-registry-shim.mjs', import.meta.url),
    )
    const kept = listAliases(builtConfig.resolve?.alias).filter(
      dropReactNativeAlias,
    )
    const resolve = builtConfig.resolve ?? {}

    resolve.alias = [
      { find: 'react-native', replacement: shimPath },
      {
        find: '@react-native/assets-registry/registry',
        replacement: assetsRegistryPath,
      },
      ...kept,
    ]
    builtConfig.resolve = resolve

    return builtConfig
  },
}

export default config
