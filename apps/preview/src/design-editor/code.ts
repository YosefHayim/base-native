import {
  HAPTICS_IMPORTS,
  VIBRATE_FUNCTION,
} from 'touchmade/kit-command/design-file.mjs'

import { readDirection, readLanguageChoices } from './languages'
import {
  type DesignSettings,
  defaultSettings,
  pickDesignChoices,
} from './settings'

// The whole file a reader copies: the imports, the choices and the provider.
export function writeDesignCode(settings: DesignSettings) {
  const { people, ...wordChoices } = pickDesignChoices(settings)
  const designLines = writeLines(wordChoices, '  ')
  const languageChoices = readLanguageChoices(settings.language)
  const imports = [PROVIDER_IMPORT]
  const blocks: string[] = []
  const providerWords = ['DesignProvider']

  // The look is not a word but a drawing, so the code imports it.
  if (people != null) {
    const lookName = `${settings.people}People`

    imports.push(
      `import { ${lookName} } from 'touchmade/people-${settings.people}'`,
    )
    designLines.push(`  people: ${lookName},`)
  }

  if (designLines.length > 0) {
    imports.unshift(DESIGN_IMPORT)
    blocks.push(writeCall('const design = createDesign', designLines))
    providerWords.push('design={design}')
  }

  if (settings.colorMode != defaultSettings.colorMode) {
    providerWords.push(`colorMode="${settings.colorMode}"`)
  }

  if (languageChoices != null) {
    const languageLines = writeLines(languageChoices, '  ')

    imports.unshift(LANGUAGE_IMPORT)
    blocks.push(writeCall('const language = createLanguage', languageLines))
    providerWords.push('language={language}')
  }

  if (settings.vibration == 'on') {
    imports.push(...HAPTICS_IMPORTS)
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

function writeCall(start: string, lines: readonly string[]) {
  return [`${start}({`, ...lines, '})'].join('\n')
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

const DESIGN_IMPORT = "import { createDesign } from 'touchmade/design'"
const PROVIDER_IMPORT =
  "import { DesignProvider } from 'touchmade/design-provider'"
const DIRECTION_IMPORT =
  "import { DirectionProvider } from 'touchmade/direction'"
const LANGUAGE_IMPORT = "import { createLanguage } from 'touchmade/language'"
