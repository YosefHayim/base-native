const { join } = require('node:path')

const { getDefaultConfig } = require('expo/metro-config')
const { withStorybook } = require('@storybook/react-native/withStorybook')

const { isLeftOut, pickSmallerPart } = require('./metro-helpers/left-out-parts')

const config = getDefaultConfig(__dirname)
const helpersFolder = join(__dirname, 'metro-helpers')
const headingTagFile = join(helpersFolder, 'heading-tag.js')
const siteFontLookFile = join(helpersFolder, 'site-font-look.js')

/** @type {NonNullable<typeof config.resolver.resolveRequest>} */
function findFile(context, moduleName, platform) {
  const picksTag = moduleName.endsWith('/propsToAccessibilityComponent.js')

  if (picksTag && context.originModulePath != headingTagFile) {
    return { type: 'sourceFile', filePath: headingTagFile }
  }

  const writesLook = moduleName.endsWith('/createReactDOMStyle.js')

  if (writesLook && context.originModulePath != siteFontLookFile) {
    return { type: 'sourceFile', filePath: siteFontLookFile }
  }

  if (platform != 'web') {
    return context.resolveRequest(context, moduleName, platform)
  }

  const askingFile = context.originModulePath

  if (isLeftOut({ askingFile, moduleName })) {
    return { type: 'empty' }
  }

  const smallerPart = pickSmallerPart({ askingFile, moduleName })

  return context.resolveRequest(context, smallerPart, platform)
}

const websiteConfig = {
  ...config,
  resolver: { ...config.resolver, resolveRequest: findFile },
}

module.exports = withStorybook(websiteConfig, {
  liteMode: true,
})
