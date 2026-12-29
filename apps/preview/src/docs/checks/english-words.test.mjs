import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const kitFolder = fileURLToPath(
  new URL('../../../../../packages/ui/src/', import.meta.url),
)

const INTRODUCTION = [
  '// Every English word of Touchmade, ready to translate.',
  '//',
  '// - Your editor marks the groups of controls you do not use. Delete them.',
  '// - A word you leave out stays English.',
  '// - Words under "Only heard" are read aloud by a screen reader, never shown.',
  '// - Did you copy the controls? Then import from your own folder, such as',
  "//   './components/ui/language'.",
]

function readKitFile(fileName) {
  return readFileSync(`${kitFolder}${fileName}`, 'utf8')
}

// The name in front of the colon, such as "    multiSelect: MultiSelectLabels".
function readGroupName(fileName, source) {
  if (fileName == 'language.ts') {
    return 'shared'
  }

  const [, afterStart] = source.split('interface WordsOfControls {\n')
  const [groupName] = afterStart.trim().split(':')

  return groupName
}

// The English words of one file, as they are written there.
function writeGroup(fileName) {
  const source = readKitFile(fileName)
  const groupName = readGroupName(fileName, source)

  // Some files export their words and others keep them.
  const plainSource = source.replace(
    '\nexport const english',
    '\nconst english',
  )
  const [, afterName = ''] = plainSource.split('\nconst english')
  const [, afterBrace = ''] = afterName.split(' = {\n')
  const [words] = afterBrace.split('\n}\n')

  const lines = words.split('\n').map(function moveIn(line) {
    if (line == '') {
      return line
    }

    // createLanguage knows the type of "{ label, count }: KanbanMove" already.
    const [start, objectType] = line.split(' }: ')

    if (objectType != null) {
      return `    ${start} }) {`
    }

    return `    ${line}`
  })

  return [`    ${groupName}: {`, ...lines, '    },'].join('\n')
}

function writeEveryWord() {
  const fileNames = readdirSync(kitFolder)
    .filter(function isCode(fileName) {
      return fileName.endsWith('.ts') || fileName.endsWith('.tsx')
    })
    .filter(function isNoTest(fileName) {
      return fileName.includes('.test.') == false
    })
    .filter(function declaresWords(fileName) {
      return readKitFile(fileName).includes("declare module './language'")
    })

  const code = [
    ...INTRODUCTION,
    "import { createLanguage } from 'touchmade/language'",
    '',
    'export const language = createLanguage({',
    "  locale: 'en-US',",
    '  words: {',
    ...['language.ts', ...fileNames].map(writeGroup),
    '  },',
    '})',
    '',
  ]

  return code.join('\n')
}

// A changed word? Run `pnpm --filter preview test english-words -u` to write it.
test('translators get every word of every control', async function listsEveryWord() {
  await expect(writeEveryWord()).toMatchFileSnapshot(
    '../../../public/english-words.ts',
  )
})
