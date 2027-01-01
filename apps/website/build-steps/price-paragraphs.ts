import { readFileSync } from 'node:fs'

import type libraryPrices from '../src/compare/library-prices.json'
import type priceWords from '../src/compare/price-words.json'
import { type PriceRow, readPriceList } from '../src/compare/prices.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { legalFacts } from '../src/legal/facts.ts'
import { isOnSale } from '../src/sale/checkout-link.ts'
import { writeLink } from './written-link.ts'

function readJson(fileName: string) {
  const file = new URL(`../src/compare/${fileName}`, import.meta.url)

  return JSON.parse(readFileSync(file, 'utf8'))
}

const prices: typeof libraryPrices = readJson('library-prices.json')
const words: typeof priceWords = readJson('price-words.json')

export const priceList = readPriceList({
  prices,
  words,
  launchPrice: legalFacts.launchPrice,
  isOnSale,
})

function writeNote(note?: string) {
  if (note == null) {
    return ''
  }

  return ` (${note})`
}

function writeRow(row: PriceRow) {
  // Our own page is on this site, so its address starts without the site.
  const source = new URL(row.source, siteUrl).href
  const once = writeLink(row.once, source)
  let subscription = words.noSubscription

  if (row.subscription != '') {
    subscription = writeLink(row.subscription, source)
  }

  const cells = [
    row.name,
    row.holds,
    `${once}${writeNote(row.offer)}${writeNote(row.onceNote)}`,
    `${subscription}${writeNote(row.subscriptionNote)}`,
  ]

  return `| ${cells.join(' | ')} |`
}

function writeTable(firstTitle: string, rows: PriceRow[]) {
  const titles = [firstTitle, words.holds, words.once, words.subscription]
  const lines = [
    `| ${titles.join(' | ')} |`,
    '| --- | --- | --- | --- |',
    ...rows.map(writeRow),
  ]

  return lines.join('\n')
}

// The prices of /compare as plain text.
export function writePriceParagraphs() {
  const { checkedOn, libraryRows, templateRows, freeLibraries } = priceList
  const { free } = words

  const freeLines = freeLibraries.map(function writeFree(library) {
    const link = writeLink(library.name, library.source)

    return `- ${link}${writeNote(library.note)}`
  })
  const answers = words.answers.flatMap(function writeAnswer(answer) {
    return [`## ${answer.title}`, answer.text]
  })

  return [
    `## ${words.title}`,
    `${words.line.replace('{checkedOn}', checkedOn)}.`,
    writeTable(words.library, libraryRows),
    writeTable(words.templates, templateRows),
    `## ${free.title}`,
    `${free.line}:`,
    freeLines.join('\n'),
    ...answers,
  ]
}
