import { expect, test } from 'vitest'

import { writeMoney } from './money-text'

function withPlainSpaces(text: string) {
  return text.replaceAll('\u00a0', ' ').replaceAll('\u202f', ' ')
}

test('an amount is written as its country does it', function followsCountry() {
  const cents = 123456

  const american = writeMoney({ cents, currency: 'USD', locale: 'en-US' })
  const german = writeMoney({ cents, currency: 'EUR', locale: 'de-DE' })
  const japanese = writeMoney({ cents, currency: 'JPY', locale: 'en-US' })
  const kuwaiti = writeMoney({ cents, currency: 'KWD', locale: 'en-US' })

  expect(american).toBe('$1,234.56')
  expect(withPlainSpaces(german)).toBe('1.234,56 €')
  expect(japanese).toBe('¥123,456')
  expect(withPlainSpaces(kuwaiti)).toBe('KWD 123.456')
})

test('a change says its direction, and nothing has none', function writesSigns() {
  const dollars = { currency: 'USD', locale: 'en-US', hasPlus: true }

  expect(writeMoney({ ...dollars, cents: 800 })).toBe('+$8.00')
  expect(writeMoney({ ...dollars, cents: -800 })).toBe('-$8.00')
  expect(writeMoney({ ...dollars, cents: 0 })).toBe('$0.00')
  expect(writeMoney({ cents: -0, currency: 'USD', locale: 'en-US' })).toBe(
    '$0.00',
  )
})
