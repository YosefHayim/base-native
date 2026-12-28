import { expect, test } from 'vitest'

import pricing from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'

import words from './words.json'

const { booking, news, questions } = words
const offerText = JSON.stringify([booking, news, questions])

test('the front page says that the booking app is still being made, never that it is finished', function saysTheTruth() {
  expect(booking.line).toContain('We are still making it')
  expect(news.line).toContain('We are still making it')
  expect(offerText.toLowerCase()).not.toContain('finished')
  expect(offerText.toLowerCase()).not.toContain('ready')
})

test('the front page names the price in the words of the pricing page, from the same facts', function namesOnePrice() {
  const { firstPrice, firstBuyers, laterPrice } = legalFacts

  expect(offerText).not.toContain('$')
  expect(offerText).not.toContain(`${firstBuyers} buyers`)
  expect(writeFacts(offerText)).toContain(
    `${firstPrice} for the first ${firstBuyers} buyers, then ${laterPrice}`,
  )
})

test('the front page promises the same emails as the pricing page', function promisesTheSame() {
  expect(news.line).toBe(pricing.waitingList.listLine)
})
