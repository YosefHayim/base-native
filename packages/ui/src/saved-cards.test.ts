import { describe, expect, test } from 'vitest'

import {
  keepLastDigits,
  readCardExpiry,
  readNeighborCard,
  type SavedCard,
  writeExpiry,
} from './saved-cards-rules'

const card: SavedCard = {
  id: 'daily',
  brand: 'Visa',
  lastDigits: '4242',
  expiryMonth: 3,
  expiryYear: 2027,
}

test('a whole card number is never shown, only its last four digits', function hidesNumber() {
  expect(keepLastDigits('4111 1111 1111 1234')).toBe('1234')
  expect(keepLastDigits('•••• 4242')).toBe('4242')
  expect(keepLastDigits('4242')).toBe('4242')
})

describe('a card', function describeExpiry() {
  test('works until the last day of its month', function worksUntilTheEnd() {
    expect(readCardExpiry(card, new Date(2027, 2, 31))).toBe('soon')
    expect(readCardExpiry(card, new Date(2027, 3, 1))).toBe('expired')
  })

  test('warns in the month before it ends, also over New Year', function warnsBefore() {
    const january = { ...card, expiryMonth: 1 }

    expect(readCardExpiry(card, new Date(2027, 1, 1))).toBe('soon')
    expect(readCardExpiry(card, new Date(2027, 0, 31))).toBe('valid')
    expect(readCardExpiry(january, new Date(2026, 11, 5))).toBe('soon')
  })

  test('is not judged before the day is known', function waitsForToday() {
    expect(readCardExpiry(card, null)).toBe('valid')
  })
})

test('the end of a card is written as it is printed on it', function writesExpiry() {
  expect(writeExpiry(card)).toBe('03/27')
})

test('the arrow keys go round the cards that can be used', function goesRound() {
  const usableIds = ['daily', 'work', 'travel']

  expect(readNeighborCard(usableIds, 'daily', 1)).toBe('work')
  expect(readNeighborCard(usableIds, 'travel', 1)).toBe('daily')
  expect(readNeighborCard(usableIds, 'daily', -1)).toBe('travel')
})
