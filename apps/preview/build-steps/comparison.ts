import { readFileSync } from 'node:fs'

import type libraryFacts from '../src/compare/library-facts.json'
import {
  type ComparedLibrary,
  fillNumbers,
  readComparison,
} from '../src/compare/numbers.ts'
import type comparisonWords from '../src/compare/words.json'
import { componentGroups } from '../src/docs/catalogue/component-groups.ts'

function readJson(fileName: string) {
  const file = new URL(`../src/compare/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

const facts: typeof libraryFacts = readJson('library-facts.json')
const words: typeof comparisonWords = readJson('words.json')

export const comparison = readComparison(facts, componentGroups)

function writeWebAnswer(web: string) {
  if (web == 'yes') {
    return words.table.yes
  }

  if (web == 'partly') {
    return words.table.partly
  }

  return words.table.noAnswer
}

// Some addresses hold brackets, which would end the link too early.
function writeLink(text: string | number, address: string) {
  return `[${text}](${address.replace('(', '%28').replace(')', '%29')})`
}

function writeRow(library: ComparedLibrary) {
  let name = writeLink(library.name, library.website)

  if (library.note != null) {
    name = `${name} (${library.note})`
  }

  if (library.notice != null) {
    name = `${name} (${writeLink(library.notice.text, library.notice.source)})`
  }

  const cells = [
    name,
    writeLink(library.components, library.componentsSource),
    writeLink(library.packages, library.packagesSource),
    writeLink(library.code, library.codeSource),
    writeLink(writeWebAnswer(library.web), library.webSource),
  ]

  return `| ${cells.join(' | ')} |`
}

// The page /compare as plain text, for whoever reads it with an assistant.
export function writeComparisonText(pageAddress: string) {
  const { hero, table, how } = words
  const titles = [
    table.library,
    table.components,
    table.packages,
    table.code,
    table.web,
  ]
  const rows = [
    `| ${titles.join(' | ')} |`,
    '| --- | --: | --: | --- | --- |',
    ...comparison.libraries.map(writeRow),
  ]
  const answers = how.answers.map(function writeAnswer({ name, text }) {
    return `**${name}** ${text}`
  })
  const paragraphs = [
    `# ${words.title}`,
    `> ${hero.line}. ${hero.needs}.`,
    `The page: ${pageAddress}`,
    `## ${table.title}`,
    `${table.line}.`,
    rows.join('\n'),
    `## ${how.title}`,
    ...answers,
  ]

  const text = fillNumbers(paragraphs.join('\n\n'), comparison.numbers)

  return `${text}\n`
}
