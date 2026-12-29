import { expect, test } from 'vitest'

import { keepBetween } from './keep-between'

test('a number stays between its two limits', function staysBetween() {
  expect(keepBetween(-3, 0, 10)).toBe(0)
  expect(keepBetween(4, 0, 10)).toBe(4)
  expect(keepBetween(25, 0, 10)).toBe(10)
})

test('when the least number is above the most one, the most one wins', function crossedLimits() {
  expect(keepBetween(4, 10, 2)).toBe(2)
})
