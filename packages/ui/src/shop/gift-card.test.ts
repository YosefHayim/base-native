import { describe, expect, test } from 'vitest'

import { canPay, readGiftCard, writeCodeInGroups } from './gift-card-rules'

const today = new Date(2027, 2, 9)

describe('a gift card', function describeGiftCard() {
  test('is full until something was spent', function isFull() {
    const giftCard = readGiftCard({ amount: 5000 }, today)

    expect(giftCard).toEqual({ status: 'full', left: 5000, shareLeft: 1 })
    expect(canPay(giftCard)).toBe(true)
  })

  test('still pays with what is left', function paysTheRest() {
    const giftCard = readGiftCard({ amount: 5000, balance: 1250 }, today)

    expect(giftCard).toEqual({
      status: 'partlyUsed',
      left: 1250,
      shareLeft: 0.25,
    })
    expect(canPay(giftCard)).toBe(true)
  })

  test('has nothing left at zero, and never less than nothing', function isEmpty() {
    const emptyCard = readGiftCard({ amount: 5000, balance: 0 }, today)
    const overdrawnCard = readGiftCard({ amount: 5000, balance: -300 }, today)

    expect(emptyCard.status).toBe('empty')
    expect(canPay(emptyCard)).toBe(false)
    expect(overdrawnCard.left).toBe(0)
  })

  test('works on its whole last day, and does not pay after it', function ends() {
    const validUntil = new Date(2027, 2, 9)
    const lateToday = new Date(2027, 2, 9, 23, 30)
    const tomorrow = new Date(2027, 2, 10)

    expect(readGiftCard({ amount: 5000, validUntil }, lateToday).status).toBe(
      'full',
    )

    const endedCard = readGiftCard({ amount: 5000, validUntil }, tomorrow)

    expect(endedCard.status).toBe('ended')
    expect(canPay(endedCard)).toBe(false)
  })
})

test('a code is read in groups of four, unless the shop has split it', function writesCode() {
  expect(writeCodeInGroups('GH7K2MWQ91')).toBe('GH7K 2MWQ 91')
  expect(writeCodeInGroups(' GIFT-2027-MAYA ')).toBe('GIFT-2027-MAYA')
})
