const { dirname } = require('node:path')

// The libraries bring everything they have, also what no page of the website
// uses, and every visitor would load it. metro.config.js puts an empty file in
// the place of these. Metro remembers an answer for the whole folder of the file
// that asks, so each entry names that folder. The build stops when a page needs
// one of them for its first drawing. What only comes after a press is seen by the
// tests of the built site.
/** @type {Record<string, string[]>} */
const LEFT_OUT_PARTS = {
  // Tabs and stacks of an app, with their headers. The website draws its own frame.
  '/expo-router/build': [
    './color',
    './layouts/Tabs',
    './layouts/createBaseTabProps',
    './layouts/createNativeStackProps',
    './layouts/experimental-stack',
    './layouts/stack-utils/createBaseStackProps',
    './react-navigation/native-stack',
    './react-navigation/native-stack/views/headerAppearance',
    './stack',
    './standard-navigation/useReconcileTabHistory',
    './views/Sitemap',
    './views/useSitemap',
  ],
  // Only an iPhone shows a page before it is opened.
  '/expo-router/build/link': ['./LinkWithPreview', './preview/HrefPreview'],
  '/expo-router/build/react-navigation/routers': [
    './DrawerRouter',
    './TabRouter',
  ],
  // This is the list of all parts. A page that uses one of these asks for it by
  // its own name and still gets it.
  '/react-native-web/dist': [
    './exports/Button/index.js',
    './exports/FlatList/index.js',
    './exports/ImageBackground/index.js',
    './exports/InputAccessoryView/index.js',
    './exports/LayoutAnimation/index.js',
    './exports/RefreshControl/index.js',
    './exports/SectionList/index.js',
    './exports/TouchableHighlight/index.js',
    './exports/TouchableNativeFeedback/index.js',
    './exports/VirtualizedList/index.js',
  ],
  '/react-native-web/dist/vendor/react-native/Animated': [
    './components/AnimatedFlatList.js',
    './components/AnimatedSectionList.js',
  ],
}

// Here a page needs one small thing of a large part, so it gets the file that
// holds only this.
/** @type {Record<string, Record<string, string>>} */
const SMALLER_PARTS = {
  '/expo-router/build': {
    'react-native-screens': 'react-native-screens/lib/module/flags',
  },
  '/expo-router/build/views': {
    // How to go forward and back, without what an app draws around its pages.
    '../layouts/StackClient': '../layouts/stack-router',
    '../react-navigation/bottom-tabs':
      '../react-navigation/bottom-tabs/utils/BottomTabBarHeightContext',
  },
  '/react-native-safe-area-context/lib/module': {
    './NativeSafeAreaProvider': require.resolve('./still-safe-area'),
  },
}

/**
 * @template Names
 * @param {Record<string, Names>} parts
 * @param {string} askingFile
 */
function findEntry(parts, askingFile) {
  const askingFolder = dirname(askingFile)

  return Object.entries(parts).find(function isAsking([folder]) {
    return askingFolder.endsWith(folder)
  })
}

/** @param {{ askingFile: string, moduleName: string }} asking */
function pickSmallerPart({ askingFile, moduleName }) {
  const entry = findEntry(SMALLER_PARTS, askingFile)

  if (entry == null) {
    return moduleName
  }

  const [, smallerNames] = entry

  return smallerNames[moduleName] ?? moduleName
}

/** @param {{ askingFile: string, moduleName: string }} asking */
function isLeftOut({ askingFile, moduleName }) {
  const entry = findEntry(LEFT_OUT_PARTS, askingFile)

  if (entry == null) {
    return false
  }

  const [, leftOutNames] = entry

  return leftOutNames.includes(moduleName)
}

module.exports = { isLeftOut, pickSmallerPart }
