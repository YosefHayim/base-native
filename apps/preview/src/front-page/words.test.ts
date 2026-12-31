import { expect, test } from 'vitest'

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
  expect(writeFacts(pricing.claimPrice)).toContain(launchPrice)
  expect(words.access.priceLine).toContain('goes up later')
  expect(words.access.priceLine).toContain('keep your access')
})

test('every price of somebody else has its own page and the day it was read', function namesSources() {
  expect(otherPrices.checkedOn).not.toBe('')
  expect(words.access.elsewhere.line).toContain('{date}')

  for (const { link, logoSource } of otherPrices.products) {
    expect(link.startsWith('https://')).toBe(true)
    expect(logoSource.startsWith('https://')).toBe(true)
  }
})

test('the offer never says that something is on sale', function saysTheTruth() {
  expect(words.access.state).toContain('Nothing is on sale yet')
  expect(words.access.button).toBe(pricing.tellMe)
})

test('the offer promises no number of later releases', function promisesNoNumber() {
  expect(words.access.promise).toContain('don’t promise how many')
})

test('the questions say that the finished booking app is not for sale yet, and name the same price', function answersTruthfully() {
  const answers = JSON.stringify(words.questions)

  expect(answers).toContain('finished but not for sale yet')
  expect(answers).not.toContain('$')
  expect(writeFacts(answers)).toContain(`${legalFacts.launchPrice} at launch`)
  expect(answers).toContain('keeps their access')
})
