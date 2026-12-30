import { describe, expect, it } from 'vitest'

import words from '@/copy/pricing.json'
import terms from '@/copy/terms.json'
import { legalFacts, writeFacts } from '@/legal/facts'

const { claim, claimLine, claimPrice, description } = words
const { assistant, build, buy, compare, hand, moments } = words
const { questions, waitingList } = words
const offerText = JSON.stringify({
  assistant,
  build,
  buy,
  compare,
  hand,
  moments,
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

    expect(shownOffer).toContain('What you will get for $29.99')
    expect(shownOffer).toContain('in the first 14 days')
    expect(shownOffer).not.toContain('count}')
    expect(shownOffer).not.toContain('Price}')
    expect(shownOffer).not.toContain('Days}')
  })

  it('says that the app is still being made, and never that it is finished', function checkNotForSale() {
    expect(claimLine).toContain('We are still making it')
    expect(description).toContain('we are still making')
    expect(description).toContain('Lifetime access')
    expect(offerText).not.toContain('finished booking app')
  })

  it('counts its screens instead of promising that nothing is missing', function checkCount() {
    expect(claimLine).toContain('{count} screens')
    expect(offerText).not.toContain('Every screen')
    expect(offerText).not.toContain('every screen')
  })

  it('calls the plain screen an example of our own, not the work of an AI product', function checkExample() {
    expect(compare.line).toContain('a plain example we made')
    expect(compare.plainSide).toContain('Our')
    expect(build.shown).toContain('not a live answer from an assistant')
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

  it('names all three emails of the waiting list', function checkEmails() {
    expect(waitingList.listLine).toContain('three emails')
  })
})
