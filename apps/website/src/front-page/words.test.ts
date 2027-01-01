import { expect, test } from 'vitest'

import libraryPrices from '@/compare/library-prices.json'
import pricing from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'

import otherPrices from './other-prices.json'
import words from './words.json'

const offerText = JSON.stringify(words.access)

test('the offer names the price from the same facts as the pricing page', function namesOnePrice() {
  const { launchPrice } = legalFacts
  const offeredPrice = writeFacts(words.access.price)

  expect(offerText).not.toContain('$')
  expect(offeredPrice).toBe(launchPrice)
  expect(writeFacts(pricing.claim)).toContain(launchPrice)
})

test('every price of somebody else is the one on Compare, with the day it was read', function readsPricesOfCompare() {
  const comparedNames = [
    ...libraryPrices.paidLibraries,
    ...libraryPrices.templateShops,
  ].map(function readName({ name }) {
    return name
  })

  expect(JSON.stringify(otherPrices)).not.toContain('$')
  expect(words.access.elsewhere.line).toContain('{date}')

  for (const { library, logoSource } of otherPrices.products) {
    expect(comparedNames).toContain(library)
    expect(logoSource.startsWith('https://')).toBe(true)
  }
})

test('the offer never says that something is on sale', function saysTheTruth() {
  expect(words.access.state).toContain('Opening soon')
  expect(words.access.button).toBe(pricing.tellMe)
})

test('the questions say that the components stay free and premium is bought apart', function answersTruthfully() {
  const answers = JSON.stringify(words.questions)

  expect(answers).toContain('is free, and stays free')
  expect(answers).toContain('Premium is a separate one-time purchase')
  expect(answers).not.toContain('$')
})
