import { describe, expect, test } from 'vitest'

import { sumAmounts, writeKnownAmount } from './chart-amounts'

function writeDollars(amount: number) {
  return `$${amount.toFixed(2)}`
}

describe('sums of amounts', function describeSums() {
  test('a sum has no more decimals than its amounts', function run() {
    expect(sumAmounts([0.1, 0.2])).toBe(0.3)
    expect(sumAmounts([0.3, -0.1])).toBe(0.2)
    expect(sumAmounts([1.005, 0.1])).toBe(1.105)
  })

  test('amounts that cancel each other out are exactly zero', function run() {
    expect(sumAmounts([1234.56, -1234.46, -0.1])).toBe(0)
    expect(sumAmounts([-0.3, 0.1, 0.2])).toBe(0)
  })

  test('amounts that the app counted itself also end at zero', function run() {
    expect(sumAmounts([100 * 1.1, -110])).toBe(0)
    expect(sumAmounts([0.1 + 0.2, -0.3])).toBe(0)
  })

  test('large amounts keep every digit', function run() {
    expect(sumAmounts([1234567890123, 0])).toBe(1234567890123)
    expect(sumAmounts([10000000000, 0.55])).toBe(10000000000.55)
    expect(sumAmounts([4820000000000, -4819999999999.99])).toBe(0.01)
    expect(sumAmounts([1e21, 1e21])).toBe(2e21)
  })

  test('tiny amounts are not rounded away', function run() {
    expect(sumAmounts([1e-7, 2e-7])).toBe(3e-7)
    expect(sumAmounts([1.5e-7, 1])).toBe(1.00000015)
  })

  test('something that is no number does not spoil the others', function run() {
    expect(sumAmounts([5, Number.NaN, Number.POSITIVE_INFINITY, 2])).toBe(7)
    expect(sumAmounts([])).toBe(0)
  })
})

describe('written amounts', function describeWritten() {
  test('something that is no number is a dash', function run() {
    expect(writeKnownAmount(Number.NaN, writeDollars)).toBe('–')
    expect(writeKnownAmount(Number.POSITIVE_INFINITY, writeDollars)).toBe('–')
    expect(writeKnownAmount(0, writeDollars)).toBe('$0.00')
  })
})
