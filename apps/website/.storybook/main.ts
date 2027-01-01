import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-native-web-vite'
import type { Alias, AliasOptions, Plugin } from 'vite'

interface WebShimPaths {
  shimPath: string
  assetsRegistryPath: string
}

function createWebShimAlias(paths: WebShimPaths) {
  return {
    resolve: {
      alias: [
        { find: 'react-native', replacement: paths.shimPath },
        {
          find: '@react-native/assets-registry/registry',
          replacement: paths.assetsRegistryPath,
        },
      ],
    },
  }
}

function addWebShims(paths: WebShimPaths): Plugin {
  function applyWebShims() {
    return createWebShimAlias(paths)
  }

  return {
    name: 'react-native-web-shim',
    enforce: 'post',
    config: applyWebShims,
  }
}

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
  stories: [
    '../src/components/**/*.stories.tsx',
    '../src/stories/**/*.stories.tsx',
  ],
  addons: ['@storybook/addon-vitest'],
  // The music and the films of the website.
  staticDirs: [{ from: '../public/media', to: '/media' }],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      modulesToTranspile: ['react-native-svg'],
    },
  },
  async viteFinal(builtConfig) {
    const shimPath = fileURLToPath(
      new URL('./react-native-web-shim.ts', import.meta.url),
    )
    const assetsRegistryPath = fileURLToPath(
      new URL('./assets-registry-shim.ts', import.meta.url),
    )
    const kept = listAliases(builtConfig.resolve?.alias).filter(
      dropReactNativeAlias,
    )
    const resolve = builtConfig.resolve ?? {}
    const listedPlugins = builtConfig.plugins ?? []

    resolve.alias = [
      { find: 'react-native', replacement: shimPath },
      {
        find: '@react-native/assets-registry/registry',
        replacement: assetsRegistryPath,
      },
      ...kept,
    ]
    builtConfig.resolve = resolve

    // The web plugin's config hook runs after viteFinal and points react-native at react-native-web.
    builtConfig.plugins = [
      ...listedPlugins,
      addWebShims({ shimPath, assetsRegistryPath }),
    ]

    return builtConfig
  },
}

export default config
