import { describe, expect, it } from 'vitest'

import words from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'

const { buy, description, questions } = words
const offerText = JSON.stringify({ buy, description, questions })

describe('the offer on the pricing page', function describeOffer() {
  it('takes the price and the days from the same facts as the legal pages', function checkFacts() {
    expect(offerText).not.toContain('$')
    expect(offerText).not.toContain(`${legalFacts.refundDays} days`)
  })

  it('leaves no place for a fact empty', function checkPlaces() {
    const shownOffer = writeFacts(offerText).replace('{count}', '36')

    expect(shownOffer).toContain('What you get for $99')
    expect(shownOffer).toContain('in the first 14 days')
    expect(shownOffer).not.toContain('Price}')
    expect(shownOffer).not.toContain('Days}')
  })

  it('says that the app is not for sale yet', function checkNotForSale() {
    expect(words.waitingList.listLine).toContain('We are still making it')
  })
})
