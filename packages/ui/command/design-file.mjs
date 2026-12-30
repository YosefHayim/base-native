import { readKitCode, settingsOfEmptyCode, writeKitCode } from './kit-code.mjs'

/**
 * @import { KitSettings } from './kit-code.mjs'
 */

/** @type {readonly ('corners' | 'density' | 'shadows')[]} */
const LOOK_SETTINGS = ['corners', 'density', 'shadows']

/** @type {readonly ('entrance' | 'numbers' | 'selection' | 'speed')[]} */
const MOTION_SETTINGS = ['entrance', 'numbers', 'selection', 'speed']

// Writes kit/app-design.tsx: the design somebody chose, around the whole app.
/** @param {KitSettings} settings */
export function writeDesignFile(settings) {
  const imports = [
    "import type { ReactNode } from 'react'",
    "import { DesignProvider } from 'touchmade/design-provider'",
  ]
  const blocks = []
  const providerWords = ['DesignProvider']
  const designLines = listDesignLines(settings)
  let children = ['      {children}']

  if (settings.people != settingsOfEmptyCode.people) {
    const lookName = `${settings.people}People`

    imports.push(
      `import { ${lookName} } from 'touchmade/people-${settings.people}'`,
    )
    designLines.push(`  people: ${lookName},`)
  }

  if (designLines.length > 0) {
    imports.push("import { createDesign } from 'touchmade/design'")
    blocks.push(
      ['const design = createDesign({', ...designLines, '})'].join('\n'),
    )
    providerWords.push('design={design}')
  }

  if (settings.colorMode != settingsOfEmptyCode.colorMode) {
    providerWords.push(`colorMode="${settings.colorMode}"`)
  }

  if (settings.language != settingsOfEmptyCode.language) {
    imports.push(
      "import { createLanguage } from 'touchmade/language'",
      `import { ${settings.language} } from './languages/${settings.language}'`,
    )
    blocks.push(`const language = createLanguage(${settings.language})`)
    providerWords.push('language={language}')
  }

  if (settings.language == 'hebrew') {
    imports.push("import { DirectionProvider } from 'touchmade/direction'")
    children = [
      '      <DirectionProvider direction="rtl">{children}</DirectionProvider>',
    ]
  }

  if (settings.vibration == 'on') {
    imports.push(...HAPTICS_IMPORTS)
    blocks.push(VIBRATE_FUNCTION)
    providerWords.push('vibrate={vibrate}')
  }

  const provider = [
    `// ${DESIGN_PAGE_NOTE}`,
    `${DESIGN_CODE_NOTE}${writeKitCode({ settings, picks: [ONLY_PICK] })}`,
    'export function AppDesign({ children }: { children: ReactNode }) {',
    '  return (',
    `    <${providerWords.join(' ')}>`,
    ...children,
    '    </DesignProvider>',
    '  )',
    '}',
  ].join('\n')

  return `${[imports.join('\n'), ...blocks, provider].join('\n\n')}\n`
}

// Only what isn't the usual look, so the file stays short.
/** @param {KitSettings} settings */
function listDesignLines(settings) {
  const { brand, font } = settings
  const lines = []

  if (brand != null) {
    lines.push(`  brand: '${brand}',`)
  }

  for (const name of LOOK_SETTINGS) {
    if (settings[name] != settingsOfEmptyCode[name]) {
      lines.push(`  ${name}: '${settings[name]}',`)
    }
  }

  if (font != settingsOfEmptyCode.font) {
    lines.push(
      '  // Load this font with expo-font, for phones that do not have it.',
      `  font: '${font}',`,
    )
  }

  const motionLines = MOTION_SETTINGS.filter(function isChosen(name) {
    return settings[name] != settingsOfEmptyCode[name]
  }).map(function writeMotion(name) {
    return `    ${name}: '${settings[name]}',`
  })

  if (motionLines.length > 0) {
    lines.push('  motion: {', ...motionLines, '  },')
  }

  return lines
}

// The settings that a design file was written for, or null.
/** @param {string} designContent */
export function readFirstSettings(designContent) {
  const codeLine = designContent.split('\n').find(function hasCode(line) {
    return line.startsWith(DESIGN_CODE_NOTE)
  })

  if (codeLine == null) {
    return null
  }

  const { kit } = readKitCode(codeLine.replace(DESIGN_CODE_NOTE, ''))

  return kit?.settings ?? null
}

const DESIGN_PAGE_NOTE = 'Your design. Every component below it follows.'
const DESIGN_CODE_NOTE = '// Made from the code '
// A code needs a pick. With the same one, the same design has the same file.
const ONLY_PICK = 'button'

/** @type {readonly string[]} */
export const HAPTICS_IMPORTS = [
  "import type { Feeling } from 'touchmade/vibration'",
  "import * as Haptics from 'expo-haptics'",
]

export const VIBRATE_FUNCTION = `function vibrate(feeling: Feeling) {
  switch (feeling) {
    case 'tick':
      return Haptics.selectionAsync()

    case 'success':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    case 'warning':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
  }
}`
