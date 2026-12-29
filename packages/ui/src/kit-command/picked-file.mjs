import { kitComponents, kitScreens } from './kit-list.mjs'

// Writes kit/picked.ts: the components and screens that the app shows.
export function writePickedFile(names) {
  const { pieces, screens } = describePicks(names)

  return [
    "import type { KitPiece, KitScreen } from './kit-types'",
    ...pieces.map(readImportLine),
    ...screens.map(readImportLine),
    '',
    '// What you picked, in the order of the first screen.',
    ...writeList(
      'export const pieces: KitPiece[] =',
      pieces.map(readEntryLine),
    ),
    '',
    ...writeList(
      'export const screens: KitScreen[] =',
      screens.map(readEntryLine),
    ),
    '',
  ].join('\n')
}

// Adds new picks to the list an app already has. A list that somebody changed
// stays as it is, and missingLines says what belongs into it.
export function joinPickedFile({ earlierContent, names }) {
  const earlierNames = [...kitComponents, ...kitScreens]
    .map(readName)
    .filter(function isInEarlierFile(name) {
      return ["'", '"'].some(function endsWithQuote(quote) {
        return (
          earlierContent.includes(`/pieces/${name}${quote}`) ||
          earlierContent.includes(`/screens/${name}${quote}`)
        )
      })
    })

  const newNames = names.filter(function isNew(name) {
    return earlierNames.includes(name) == false
  })
  const isUnchanged =
    dropFormatting(earlierContent) ==
    dropFormatting(writePickedFile(earlierNames))

  if (isUnchanged) {
    return {
      content: writePickedFile([...earlierNames, ...newNames]),
      missingLines: [],
    }
  }

  const { pieces, screens } = describePicks(newNames)
  const newPicks = [...pieces, ...screens]

  return {
    content: earlierContent,
    missingLines: [
      ...newPicks.map(readImportLine),
      ...newPicks.map(readEntryLine),
    ],
  }
}

// A formatter may change these without changing the list.
const FORMATTING = [' ', '\n', '\r', '\t', ';', ',', "'", '"']

function dropFormatting(content) {
  return [...content]
    .filter(function isMeaning(letter) {
      return FORMATTING.includes(letter) == false
    })
    .join('')
}

function describePicks(names) {
  const pickedComponents = kitComponents.filter(isPicked)
  const pickedScreens = kitScreens.filter(isPicked)

  function isPicked({ name }) {
    return names.includes(name)
  }

  return {
    pieces: pickedComponents.map(function describePiece({ name }) {
      const component = `${writeComponentName(name)}Piece`

      return {
        importLine: `import { ${component} } from './pieces/${name}'`,
        entryLine: `  { name: '${name}', Piece: ${component} },`,
      }
    }),
    screens: pickedScreens.map(function describeScreen({ name, title }) {
      const component = `${writeComponentName(name.replace('-screen', ''))}Page`

      return {
        importLine: `import { ${component} } from './screens/${name}'`,
        entryLine: `  { name: '${name}', title: '${title}', Screen: ${component} },`,
      }
    }),
  }
}

function readName({ name }) {
  return name
}

function readImportLine({ importLine }) {
  return importLine
}

function readEntryLine({ entryLine }) {
  return entryLine
}

function writeList(start, lines) {
  if (lines.length == 0) {
    return [`${start} []`]
  }

  return [`${start} [`, ...lines, ']']
}

// order-summary becomes OrderSummary.
function writeComponentName(name) {
  return name
    .split('-')
    .map(function writeCapital(word) {
      return `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`
    })
    .join('')
}
