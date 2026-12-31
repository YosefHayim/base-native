import { describe, expect, test } from 'vitest'

import { writePriceParagraphs } from '../../build-steps/price-paragraphs.ts'
import { legalFacts } from '../legal/facts'
import { comparison } from './comparison'
import prices from './library-prices.json'
import { writeDay } from './numbers'
import { arePricesOld } from './price-age'
import { priceList } from './price-list'
import words from './price-words.json'
import { readPriceList } from './prices'

const { paidLibraries, templateShops, freeLibraries } = prices
const ourPrice = Number(legalFacts.launchPrice.replace('$', ''))

function readName({ name }: { name: string }) {
  return name
}

function describePrices() {
  test('every library on Compare has a price or is named as free, never both', function answersForEveryLibrary() {
    const paidNames = [...paidLibraries, ...templateShops].map(readName)
    const freeNames = freeLibraries.map(readName)

    for (const { name } of comparison.libraries.slice(1)) {
      const places = [...paidNames, ...freeNames].filter(
        function isThisLibrary(knownName) {
          return knownName == name
        },
      )

      expect(places, name).toEqual([name])
    }
  })

  test('every price and every free library has a page where we read it', function namesSources() {
    for (const { name, source } of [
      ...paidLibraries,
      ...templateShops,
      ...freeLibraries,
    ]) {
      expect(source.startsWith('https://'), name).toBe(true)
    }

    expect(words.line).toContain('{checkedOn}')
    expect(priceList.checkedOn).toBe(writeDay(prices.checkedOn))
  })

  test('an offer never replaces the normal price, and names the day it was seen', function datesOffers() {
    const onOffer = {
      name: 'A library',
      holds: 'Components',
      once: 80,
      offer: 39.5,
      source: 'https://example.com',
    }
    const [, row] = readPriceList({
      prices: { ...prices, checkedOn: '2027-02-03', paidLibraries: [onOffer] },
      words,
      launchPrice: '$12.50',
      isOnSale: true,
    }).libraryRows

    expect(row).toMatchObject({
      once: '$80',
      offer: 'Offer on 3 February: $39.50',
    })
  })

  test('our price is the one of the pricing page, and says that it opens soon until it is sold', function showsOurPrice() {
    const facts = { prices, words, launchPrice: '$12.50' }
    const [beforeTheSale] = readPriceList({
      ...facts,
      isOnSale: false,
    }).libraryRows
    const [onSale] = readPriceList({ ...facts, isOnSale: true }).libraryRows

    expect(beforeTheSale).toMatchObject({
      name: 'Touchmade',
      once: '$12.50',
      onceNote: 'Launch price, opens soon',
    })
    expect(onSale).toMatchObject({ once: '$12.50', onceNote: 'Launch price' })
    expect(priceList.libraryRows[0]?.once).toBe(legalFacts.launchPrice)
  })

  test('each number says if it is paid once or again and again', function namesPeriods() {
    const rows = [...priceList.libraryRows, ...priceList.templateRows]

    function readSubscription(libraryName: string) {
      return rows.find(function isThisLibrary({ name }) {
        return name == libraryName
      })?.subscription
    }

    expect(readSubscription('Lumio UI')).toBe('$15 a month or $150 a year')
    expect(readSubscription('NativewindUI')).toBe('$99 for three months')
    expect(readSubscription('SwipeUI')).toBe('')
  })

  test('who names no price to pay once is shown like that, and stands last', function showsMissingPrices() {
    const lastRow = priceList.templateRows.at(-1)

    expect(lastRow?.once).toBe('None on its page')
    expect(lastRow?.subscription).toBe('$29 a month or $199 a year')
    expect(JSON.stringify(priceList)).not.toContain('undefined')
  })

  // Failed? The page says both of these, so write its sentence again.
  test('ours is the lowest price to pay once, also beside offers, and a month of four others costs less', function provesTheSentence() {
    const [costsLess] = words.answers

    for (const library of [...paidLibraries, ...templateShops]) {
      if ('once' in library) {
        expect(library.once, library.name).toBeGreaterThan(ourPrice)
      }

      if ('offer' in library) {
        expect(library.offer, library.name).toBeGreaterThan(ourPrice)
      }
    }

    const cheaperMonths = [...paidLibraries, ...templateShops].filter(
      function costsLessForAMonth(library) {
        return 'perMonth' in library && library.perMonth < ourPrice
      },
    )

    expect(cheaperMonths.map(readName).toSorted()).toEqual([
      'Argon PRO',
      'GlideUI',
      'Lumio UI',
      'Motionary',
    ])
    expect(costsLess?.text).toContain(
      'GlideUI, Lumio UI, Motionary and the pass of Creative Tim cost less',
    )
    expect(costsLess?.text).toContain('our launch price is the lowest')
  })

  test('the words type no price of their own', function readsPricesFromFacts() {
    for (const digit of '0123456789') {
      expect(JSON.stringify(words)).not.toContain(digit)
    }
  })

  test('the text for assistants has every price and every free library', function tellsAssistants() {
    const text = writePriceParagraphs().join('\n')

    for (const row of [...priceList.libraryRows, ...priceList.templateRows]) {
      expect(text).toContain(`| ${row.name} | ${row.holds} | [${row.once}](`)

      if (row.offer != null) {
        expect(text).toContain(row.offer)
      }
    }

    for (const { name, source } of freeLibraries) {
      expect(text).toContain(`[${name}](${source})`)
    }

    expect(text).toContain(writeDay(prices.checkedOn))
  })

  test('prices are old after three months, and not a day before', function getsOld() {
    expect(arePricesOld('2026-12-15', new Date('2027-03-15'))).toBe(false)
    expect(arePricesOld('2026-12-15', new Date('2027-03-16'))).toBe(true)
  })
}

describe('the prices of other libraries', describePrices)
