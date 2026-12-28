import { describe, expect, it } from 'vitest'

import words from '@/copy/pricing.json'
import terms from '@/copy/terms.json'
import { legalFacts, writeFacts } from '@/legal/facts'

const { claim, claimLine, claimPrice, description } = words
const { buy, questions, waitingList } = words
const offerText = JSON.stringify({
  buy,
  claim,
  claimLine,
  claimPrice,
  description,
  questions,
})

describe('the offer on the pricing page', function describeOffer() {
  it('takes the price and the days from the same facts as the legal pages', function checkFacts() {
    expect(offerText).not.toContain('$')
    expect(offerText).not.toContain(`${legalFacts.refundDays} days`)
  })

  it('leaves no place for a fact empty', function checkPlaces() {
    const shownOffer = writeFacts(offerText).replaceAll('{count}', '36')

    expect(shownOffer).toContain('What you will get for $99')
    expect(shownOffer).toContain('in the first 14 days')
    expect(shownOffer).not.toContain('count}')
    expect(shownOffer).not.toContain('Price}')
    expect(shownOffer).not.toContain('Days}')
  })

  it('says that the app is still being made, and never that it is finished', function checkNotForSale() {
    expect(claimLine).toContain('We are still making it')
    expect(description).toContain('we are still making')
    expect(offerText).not.toContain('finished booking app')
  })

  it('counts its screens instead of promising that nothing is missing', function checkCount() {
    expect(claim).toContain('{count} screens')
    expect(offerText).not.toContain('Every screen')
    expect(offerText).not.toContain('every screen')
  })

  it('says beside the price and in the terms how many buyers pay the first price', function checkFirstBuyers() {
    const shownFirstPrice = writeFacts(claimPrice)
    const shownLaterPrice = writeFacts(buy.later)
    const shownTerms = writeFacts(JSON.stringify(terms.buying))

    expect(shownFirstPrice).toBe('$99 for the first 10 buyers')
    expect(shownLaterPrice).toBe('For the first 10 buyers, then $149')
    expect(shownTerms).toContain('$99 for the first 10 buyers, then $149')
  })

  it('takes the number of first buyers from the facts, never as a countdown', function checkCountdown() {
    const writtenTexts = JSON.stringify([words, terms])

    expect(writtenTexts).not.toContain('10 buyers')
    expect(writtenTexts).not.toContain(' left at this price')
    expect(writtenTexts).not.toContain('places left')
  })

  it('promises updates only when the terms do', function checkUpdates() {
    expect(JSON.stringify(terms)).not.toContain('pdates')
    expect(offerText).not.toContain('pdates')
  })

  it('sends the app of a client to Apple from the account of that client', function checkApple() {
    expect(offerText).toContain('from their own Apple developer account')
  })

  it('names all three emails of the waiting list', function checkEmails() {
    expect(waitingList.listLine).toContain('three emails')
  })
})
