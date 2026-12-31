import type libraryPrices from './library-prices.json'
import { writeDay } from './numbers.ts'
import type priceWords from './price-words.json'

export type PriceWords = typeof priceWords

// As library-prices.json says it, in US dollars.
interface PricedLibrary {
  name: string
  holds: string
  source: string
  // Nothing here means that its page names no price.
  once?: number
  onceNote?: string
  perMonth?: number
  perQuarter?: number
  perYear?: number
  subscriptionNote?: string
}

interface FreeLibrary {
  name: string
  // Its license, which says that it costs nothing.
  source: string
  // What the same people sell beside it.
  note?: string
}

// One row of the table, ready to read.
export interface PriceRow {
  name: string
  holds: string
  source: string
  once: string
  onceNote?: string | undefined
  subscription: string
  subscriptionNote?: string | undefined
}

interface PriceListFacts {
  prices: typeof libraryPrices
  words: PriceWords
  launchPrice: string
  isOnSale: boolean
}

// Compare, Pricing and the text for assistants all read the prices here. Ours
// stands first, and then the lowest one.
export function readPriceList(facts: PriceListFacts) {
  const { prices, words } = facts
  const freeLibraries: FreeLibrary[] = prices.freeLibraries

  const paidRows = writePriceRows(prices.paidLibraries, words)
  const templateRows = writePriceRows(prices.templateShops, words)

  return {
    checkedOn: writeDay(prices.checkedOn),
    libraryRows: [writeOurRow(facts), ...paidRows],
    templateRows,
    freeLibraries,
  }
}

function writePriceRows(libraries: PricedLibrary[], words: PriceWords) {
  const lowestFirst = [...libraries].sort(putLowestFirst)

  return lowestFirst.map(function writeRow(library) {
    return writePriceRow(library, words)
  })
}

function putLowestFirst(first: PricedLibrary, second: PricedLibrary) {
  // Who names no price stands at the end.
  const firstPrice = first.once ?? Number.MAX_SAFE_INTEGER
  const secondPrice = second.once ?? Number.MAX_SAFE_INTEGER

  return firstPrice - secondPrice
}

// Until people can buy it, our price has to say that it only opens soon.
function writeOurRow({ words, launchPrice, isOnSale }: PriceListFacts) {
  let onceNote = words.ours.noteBeforeSale

  if (isOnSale) {
    onceNote = words.ours.noteOnSale
  }

  const ourRow: PriceRow = {
    name: words.ours.name,
    holds: words.ours.holds,
    source: '/pricing',
    once: launchPrice,
    onceNote,
    subscription: '',
  }

  return ourRow
}

function writePriceRow(library: PricedLibrary, words: PriceWords) {
  const { name, holds, source, onceNote, subscriptionNote } = library
  let once = words.notPublished

  if (library.once != null) {
    once = `$${library.once}`
  }

  const row: PriceRow = {
    name,
    holds,
    source,
    once,
    onceNote,
    subscription: writeSubscription(library, words),
    subscriptionNote,
  }

  return row
}

// Such as "$15 a month or $150 a year". Empty without a subscription.
function writeSubscription(library: PricedLibrary, words: PriceWords) {
  const { perMonth, perQuarter, perYear } = library
  const choices: string[] = []

  if (perMonth != null) {
    choices.push(words.perMonth.replace('{price}', `${perMonth}`))
  }

  if (perQuarter != null) {
    choices.push(words.perQuarter.replace('{price}', `${perQuarter}`))
  }

  if (perYear != null) {
    choices.push(words.perYear.replace('{price}', `${perYear}`))
  }

  return choices.join(words.or)
}
