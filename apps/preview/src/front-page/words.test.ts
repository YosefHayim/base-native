import { expect, test } from 'vitest'

import privacy from '@/copy/privacy.json'
import { legalFacts, writeFacts } from '@/legal/facts'

import words from './words.json'

const { news, questions } = words
const offerText = JSON.stringify([news, questions])

test('the front page never says that the booking app is finished', function saysTheTruth() {
  expect(offerText).toContain('we are still making it')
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

test('the newsletter brings what the privacy page names', function promisesTheSame() {
  const privacyText = JSON.stringify(privacy.waitingList)

  for (const promise of ['new component', 'app template']) {
    expect(news.line).toContain(promise)
    expect(privacyText).toContain(promise)
  }
})
