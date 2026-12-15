import { describe, expect, test } from 'vitest'

import { pickTabBarMark } from './tab-bar'

const ALERT_COUNT = 3

function returnsCountWhenTheNumberIsPositive() {
  const mark = pickTabBarMark(ALERT_COUNT, false)

  expect(mark).toBe('count')
}

function returnsCountWhenADotIsAlsoSet() {
  const mark = pickTabBarMark(ALERT_COUNT, true)

  expect(mark).toBe('count')
}

function returnsDotWhenTheNumberIsEmpty() {
  const mark = pickTabBarMark(null, true)

  expect(mark).toBe('dot')
}

function returnsPlainWhenNeitherMarkIsSet() {
  const mark = pickTabBarMark(null, false)

  expect(mark).toBe('plain')
}

function returnsPlainWhenTheNumberIsZero() {
  const mark = pickTabBarMark(0, false)

  expect(mark).toBe('plain')
}

function returnsDotWhenTheNumberIsZero() {
  const mark = pickTabBarMark(0, true)

  expect(mark).toBe('dot')
}

function describePickTabBarMark() {
  test(
    'returns a count when the number is positive',
    returnsCountWhenTheNumberIsPositive,
  )
  test(
    'returns a count when a dot is also set',
    returnsCountWhenADotIsAlsoSet,
  )
  test(
    'returns a dot when the number is empty and the dot is set',
    returnsDotWhenTheNumberIsEmpty,
  )
  test(
    'returns plain when neither mark is set',
    returnsPlainWhenNeitherMarkIsSet,
  )
  test('returns plain when the number is zero', returnsPlainWhenTheNumberIsZero)
  test(
    'returns a dot when the number is zero and the dot is set',
    returnsDotWhenTheNumberIsZero,
  )
}

describe('pickTabBarMark', describePickTabBarMark)
