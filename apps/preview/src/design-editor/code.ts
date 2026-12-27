import { readDirection, readLanguageChoices } from './languages'
import {
  type DesignSettings,
  defaultSettings,
  pickDesignChoices,
} from './settings'

// The whole file a reader copies: the imports, the choices and the provider.
export function writeDesignCode(settings: DesignSettings) {
  const designChoices = pickDesignChoices(settings)
  const languageChoices = readLanguageChoices(settings.language)
  const imports = [PROVIDER_IMPORT]
  const blocks: string[] = []
  const providerWords = ['DesignProvider']

  if (Object.keys(designChoices).length > 0) {
    imports.unshift(DESIGN_IMPORT)
    blocks.push(writeCall('const design = createDesign', designChoices))
    providerWords.push('design={design}')
  }

  if (settings.colorMode != defaultSettings.colorMode) {
    providerWords.push(`colorMode="${settings.colorMode}"`)
  }

  if (languageChoices != null) {
    imports.unshift(LANGUAGE_IMPORT)
    blocks.push(writeCall('const language = createLanguage', languageChoices))
    providerWords.push('language={language}')
  }

  if (settings.vibration == 'on') {
    imports.push(FEELING_IMPORT, HAPTICS_IMPORT)
    blocks.push(VIBRATE_FUNCTION)
    providerWords.push('vibrate={vibrate}')
  }

  let home = ['      <Home />']

  if (readDirection(settings.language) == 'rtl') {
    imports.unshift(DIRECTION_IMPORT)
    home = [
      '      <DirectionProvider direction="rtl">',
      '        <Home />',
      '      </DirectionProvider>',
    ]
  }

  const app = [
    'export function App() {',
    '  return (',
    `    <${providerWords.join(' ')}>`,
    ...home,
    '    </DesignProvider>',
    '  )',
    '}',
  ].join('\n')

  return [imports.join('\n'), ...blocks, app].join('\n\n')
}

function writeCall(start: string, choices: object) {
  return [`${start}({`, ...writeLines(choices, '  '), '})'].join('\n')
}

// One line for every choice. A group, such as motion, gets its own braces.
function writeLines(choices: object, space: string): string[] {
  return Object.entries(choices).flatMap(function writeChoice([name, choice]) {
    if (typeof choice == 'object') {
      const innerLines = writeLines(choice, `${space}  `)

      return [`${space}${name}: {`, ...innerLines, `${space}},`]
    }

    return [`${space}${name}: ${writeWord(choice)},`]
  })
}

function writeWord(word: string) {
  if (word.includes("'")) {
    return `"${word}"`
  }

  return `'${word}'`
}

const DESIGN_IMPORT = "import { createDesign } from 'base-native/design'"
const PROVIDER_IMPORT =
  "import { DesignProvider } from 'base-native/design-provider'"
const DIRECTION_IMPORT =
  "import { DirectionProvider } from 'base-native/direction'"
const LANGUAGE_IMPORT = "import { createLanguage } from 'base-native/language'"
const FEELING_IMPORT = "import type { Feeling } from 'base-native/vibration'"
const HAPTICS_IMPORT = "import * as Haptics from 'expo-haptics'"

const VIBRATE_FUNCTION = `function vibrate(feeling: Feeling) {
  switch (feeling) {
    case 'tick':
      return Haptics.selectionAsync()

    case 'success':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    case 'warning':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
  }
}`
