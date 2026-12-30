import { expect, test } from 'vitest'

import pricing from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'

import words from './words.json'

const offerText = JSON.stringify(words.access)

test('the offer names the price from the same facts as the pricing page', function namesOnePrice() {
  const { firstPrice, firstBuyers, laterPrice } = legalFacts
  const offered = writeFacts(`${words.access.price} ${words.access.priceLine}`)

  expect(offerText).not.toContain('$')
  expect(offered).toBe(
    `${firstPrice} once for the first ${firstBuyers} buyers, then ${laterPrice}`,
  )
  expect(writeFacts(pricing.claimPrice)).toContain(firstPrice)
})

test('the offer never says that something is on sale', function saysTheTruth() {
  expect(words.access.state).toContain('Nothing is on sale yet')
  expect(words.access.button).toBe(pricing.tellMe)
})

test('the offer promises no number of later releases', function promisesNoNumber() {
  expect(words.access.pass.promise).toContain('don’t promise how many')
})
