import type libraryPrices from './library-prices.json'
import { writeDay, writeDayWithoutYear } from './numbers.ts'
import type priceWords from './price-words.json'

export type PriceWords = typeof priceWords

// As library-prices.json says it, in US dollars.
interface PricedLibrary {
  name: string
  holds: string
  source: string
  // Nothing here means that its page names no price to pay once.
  once?: number
  onceNote?: string
  // What the page asked instead of once, on the day it was read.
  offer?: number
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
  offer?: string | undefined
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
  const { prices } = facts
  const freeLibraries: FreeLibrary[] = prices.freeLibraries

  const paidRows = writePriceRows(prices.paidLibraries, facts)
  const templateRows = writePriceRows(prices.templateShops, facts)

  return {
    checkedOn: writeDay(prices.checkedOn),
    libraryRows: [writeOurRow(facts), ...paidRows],
    templateRows,
    freeLibraries,
  }
}

function writePriceRows(libraries: PricedLibrary[], facts: PriceListFacts) {
  const lowestFirst = [...libraries].sort(putLowestFirst)

  return lowestFirst.map(function writeRow(library) {
    return writePriceRow(library, facts)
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

function writePriceRow(library: PricedLibrary, facts: PriceListFacts) {
  const { name, holds, source, onceNote, subscriptionNote } = library
  const { words } = facts
  let once = words.noPriceOnce

  if (library.once != null) {
    once = `$${library.once}`
  }

  const row: PriceRow = {
    name,
    holds,
    source,
    once,
    onceNote,
    offer: writeOffer(library.offer, facts),
    subscription: writeSubscription(library, words),
    subscriptionNote,
  }

  return row
}

// An offer ends, so it always names the day that somebody saw it, such as
// "Offer on 31 December: $39.50".
function writeOffer(offer: number | undefined, facts: PriceListFacts) {
  if (offer == null) {
    return undefined
  }

  const { words, prices } = facts
  let amount = `${offer}`

  if (Number.isInteger(offer) == false) {
    amount = offer.toFixed(2)
  }

  return words.offer
    .replace('{day}', writeDayWithoutYear(prices.checkedOn))
    .replace('{price}', amount)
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
