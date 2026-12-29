const { join } = require('node:path')

const { getDefaultConfig } = require('expo/metro-config')
const { withStorybook } = require('@storybook/react-native/withStorybook')

const config = getDefaultConfig(__dirname)
const headingTagFile = join(__dirname, 'heading-tag.js')
const siteFontLookFile = join(__dirname, 'site-font-look.js')

config.resolver.resolveRequest = function findFile(
  context,
  moduleName,
  platform,
) {
  const picksTag = moduleName.endsWith('/propsToAccessibilityComponent.js')

  if (picksTag && context.originModulePath != headingTagFile) {
    return { type: 'sourceFile', filePath: headingTagFile }
  }

  const writesLook = moduleName.endsWith('/createReactDOMStyle.js')

  if (writesLook && context.originModulePath != siteFontLookFile) {
    return { type: 'sourceFile', filePath: siteFontLookFile }
  }

  return context.resolveRequest(context, moduleName, platform)
}

module.exports = withStorybook(config, {
  liteMode: true,
})
