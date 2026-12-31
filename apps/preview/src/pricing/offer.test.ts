import { describe, expect, it } from 'vitest'

import words from '@/copy/pricing.json'
import terms from '@/copy/terms.json'
import { legalFacts, writeFacts } from '@/legal/facts'

import { writeOffer } from './offer-words'

const { booking, buy, claim, claimLine, claimPrice, description } = words
const { pieces, questions, shelf, waitingList } = words
const offerText = JSON.stringify({
  booking,
  buy,
  claim,
  claimLine,
  claimPrice,
  description,
  pieces,
  questions,
  shelf,
})

describe('the offer on the pricing page', function describeOffer() {
  it('takes the price and the days from the same facts as the legal pages', function checkFacts() {
    expect(offerText).not.toContain('$')
    expect(offerText).not.toContain(`${legalFacts.refundDays} days`)
  })

  it('leaves no place for a price or a count empty', function checkPlaces() {
    // The count of free components comes from the kit, on the page itself.
    const shownOffer = writeOffer(offerText).replaceAll('{components}', '')

    expect(shownOffer).toContain('Lifetime access for $29.99')
    expect(shownOffer).toContain('in the first 14 days')
    expect(shownOffer).not.toContain('Count}')
    expect(shownOffer).not.toContain('Price}')
    expect(shownOffer).not.toContain('Days}')
  })

  it('counts the paid parts that it names, and never the free one', function checkCounts() {
    expect(writeOffer('{businessCount}')).toBe('25')
    expect(writeOffer('{pieceCount}')).toBe('6')
    expect(writeOffer('{paidCount}')).toBe('31')
  })

  it('says that no server is included and promises no number of later releases', function checkLimits() {
    const holdings = JSON.stringify(buy)

    expect(holdings).toContain('A server. You connect your own')
    expect(holdings).toContain('Not included')
    expect(buy.promise).toContain('don’t promise how many')
  })

  it('says beside the price and in the terms that it goes up and early buyers keep their access', function checkLaunchPrice() {
    const shownPrice = writeFacts(claimPrice)
    const shownTerms = writeFacts(JSON.stringify(terms.buying))

    expect(shownPrice).toBe('$29.99 launch price')
    expect(buy.later).toContain('goes up later')
    expect(buy.later).toContain('keep your access')
    expect(shownTerms).toContain('$29.99, in US dollars')
    expect(shownTerms).toContain('goes up later')
    expect(shownTerms).toContain('keep your access')
  })

  it('counts no buyers and never counts down', function checkCountdown() {
    const writtenTexts = JSON.stringify([words, terms])

    expect(writtenTexts).not.toContain('buyers, then')
    expect(writtenTexts).not.toContain('first 10')
    expect(writtenTexts).not.toContain('only now')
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

  it('says that nothing is on sale yet and names all three emails of the waiting list', function checkEmails() {
    expect(waitingList.listLine).toContain('Selling is not switched on yet')
    expect(waitingList.listLine).toContain('three emails')
  })
})
