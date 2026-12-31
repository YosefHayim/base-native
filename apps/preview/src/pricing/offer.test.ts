import { describe, expect, it } from 'vitest'

import license from '@/copy/license.json'
import words from '@/copy/pricing.json'
import terms from '@/copy/terms.json'
import frontPage from '@/front-page/words.json'
import { legalFacts, writeFacts } from '@/legal/facts'

const { claim, claimLine, buy, questions, waitingList } = words
const offerText = JSON.stringify(words)
const shownTerms = writeFacts(JSON.stringify(terms.buying))

describe('the offer on the pricing page', function describeOffer() {
  it('takes the price and the days from the same facts as the legal pages', function checkFacts() {
    expect(offerText).not.toContain('$')
    expect(offerText).not.toContain(`${legalFacts.refundDays} days`)
    expect(writeFacts(claim)).toBe('Get everything premium for $29.99')
    expect(writeFacts(JSON.stringify(buy))).toContain(
      'Your money back within 14 days',
    )
    expect(shownTerms).toContain('within 14 days')
  })

  it('leaves no place for a price or the days empty', function checkPlaces() {
    const shownOffer = writeFacts(JSON.stringify([claim, buy, questions]))

    expect(shownOffer).not.toContain('{launchPrice}')
    expect(shownOffer).not.toContain('{refundDays}')
  })

  it('counts nothing and speaks of no plans', function checkSelling() {
    const { title, line, state } = frontPage.access
    const sellingTexts = JSON.stringify([
      claim,
      claimLine,
      buy,
      waitingList.listLine,
      title,
      line,
      state,
    ])

    expect(sellingTexts).not.toContain('template')
    expect(sellingTexts).not.toContain('later')
    expect(sellingTexts).not.toContain('promise')
    expect(sellingTexts).not.toContain('first')
    expect(sellingTexts).not.toContain('Count}')
  })

  it('says that new releases are included, and the terms promise no number or date', function checkLimits() {
    expect(JSON.stringify(buy)).toContain('new releases included')
    expect(shownTerms).toContain('that we release later')
    expect(shownTerms).toContain(
      'We don’t promise how many there will be, or when',
    )
    expect(license.booking.line).toContain('also the later ones')
  })

  it('says that a purchase is for one developer and that a server is their own', function checkConditions() {
    expect(buy.conditions).toContain('For one developer')
    expect(buy.conditions).toContain('your own server')
    expect(shownTerms).toContain('One purchase covers one person')
  })

  it('calls the price a launch price, and the terms say that it goes up and early buyers keep their access', function checkLaunchPrice() {
    expect(buy.conditions).toContain('Launch price')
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

  it('says that premium isn’t open yet', function checkNotOpen() {
    expect(waitingList.listLine).toContain('the day premium opens')
  })
})
