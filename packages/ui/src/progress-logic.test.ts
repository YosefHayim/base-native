import { describe, expect, test } from 'vitest'

import { clampProgress } from './progress-logic'

function returnsZeroWhenMissing() {
  const clampedProgress = clampProgress(null)

  expect(clampedProgress).toBe(0)
}

function keepsZero() {
  const clampedProgress = clampProgress(0)

  expect(clampedProgress).toBe(0)
}

function keepsForty() {
  const clampedProgress = clampProgress(40)

  expect(clampedProgress).toBe(40)
}

function keepsOneHundred() {
  const clampedProgress = clampProgress(100)

  expect(clampedProgress).toBe(100)
}

function returnsZeroWhenBelowEmpty() {
  const clampedProgress = clampProgress(-5)

  expect(clampedProgress).toBe(0)
}

function returnsFullWhenAboveFull() {
  const clampedProgress = clampProgress(140)

  expect(clampedProgress).toBe(100)
}

function describeClampProgress() {
  test('returns 0 when the amount is missing', returnsZeroWhenMissing)
  test('keeps 0', keepsZero)
  test('keeps 40', keepsForty)
  test('keeps 100', keepsOneHundred)

  test('returns 0 when the amount is below 0', returnsZeroWhenBelowEmpty)
  test('returns 100 when the amount is above 100', returnsFullWhenAboveFull)
}

describe('clampProgress', describeClampProgress)
