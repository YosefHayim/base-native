import { describe, expect, test } from 'vitest'

import { readStarFill } from './rating-stars-rules'

function returnsEmptyBelowZero() {
  expect(readStarFill(-1, 0)).toBe(0)
}

function returnsFullForAFinishedStar() {
  expect(readStarFill(3.5, 2)).toBe(1)
}

function returnsThePartialFill() {
  expect(readStarFill(3.5, 3)).toBe(0.5)
}

function returnsEmptyAfterTheScore() {
  expect(readStarFill(3.5, 4)).toBe(0)
}

function returnsFullWhenTheScoreIsAboveFive() {
  expect(readStarFill(9, 4)).toBe(1)
}

function describeReadStarFill() {
  test('returns empty when the score is below zero', returnsEmptyBelowZero)
  test('returns full for a finished star', returnsFullForAFinishedStar)
  test('returns the partial fill', returnsThePartialFill)
  test('returns empty after the score', returnsEmptyAfterTheScore)
  test(
    'returns full when the score is above five',
    returnsFullWhenTheScoreIsAboveFive,
  )
}

describe('readStarFill', describeReadStarFill)
