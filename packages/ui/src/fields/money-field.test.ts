import { describe, expect, test } from 'vitest'

import { formatCents, readCents, readCurrencyLook } from './money-field-rules'
import { readNumberSigns } from './number-field-rules'

const english = readNumberSigns('en-US')
const german = readNumberSigns('de-DE')

describe('cents', function describeCents() {
  test('are exact where a multiplication is not', function staysExact() {
    expect(readCents('19.99', english, 2)).toBe(1999)
    expect(readCents('1.15', english, 2)).toBe(115)
    expect(readCents('9,007,199,254,740.99', english, 2)).toBe(900719925474099)
  })

  test('are filled up while the amount is half typed', function fillsUp() {
    expect(readCents('12', english, 2)).toBe(1200)
    expect(readCents('12.', english, 2)).toBe(1200)
    expect(readCents('12.5', english, 2)).toBe(1250)
  })

  test('are empty for an empty field, not zero', function readsEmpty() {
    expect(readCents('', english, 2)).toBeNull()
    expect(readCents('-', english, 2)).toBeNull()
    expect(readCents('0', english, 2)).toBe(0)
  })

  test('can be below zero for a refund', function readsRefund() {
    expect(readCents('-12.50', english, 2)).toBe(-1250)
  })

  test('follow the currency: yen has none, dinar has three', function followsCurrency() {
    expect(readCents('1,200', english, 0)).toBe(1200)
    expect(readCents('1.2', english, 3)).toBe(1200)
  })
})

test('an amount is written as its country does it', function writesAmounts() {
  expect(formatCents(123456, english, 2)).toBe('1,234.56')
  expect(formatCents(123456, german, 2)).toBe('1.234,56')
  expect(formatCents(-5, english, 2)).toBe('-0.05')
  expect(formatCents(1200, english, 0)).toBe('1,200')
  expect(formatCents(null, english, 2)).toBe('')
})

test('the currency stands where its country puts it', function placesCurrency() {
  expect(readCurrencyLook('USD', 'en-US')).toEqual({
    symbol: '$',
    place: 'before',
    decimals: 2,
  })
  expect(readCurrencyLook('EUR', 'de-DE')).toEqual({
    symbol: '€',
    place: 'after',
    decimals: 2,
  })
  expect(readCurrencyLook('ILS', 'he-IL')).toMatchObject({
    symbol: '₪',
    place: 'after',
  })
  expect(readCurrencyLook('JPY', 'ja-JP').decimals).toBe(0)
  expect(readCurrencyLook('KWD', 'en-US').decimals).toBe(3)
})
