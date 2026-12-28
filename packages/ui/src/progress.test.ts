import { describe, expect, test } from 'vitest'

import { clampProgress, readFillShift } from './progress'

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

function returnsNegativeOneTwenty() {
  const trackWidth = 200
  const clampedProgress = 40

  const fillShift = readFillShift(trackWidth, clampedProgress)

  expect(fillShift).toBe(-120)
}

function returnsNegativeTwoHundred() {
  const trackWidth = 200
  const clampedProgress = 0

  const fillShift = readFillShift(trackWidth, clampedProgress)

  expect(fillShift).toBe(-200)
}

function returnsZeroWhenProgressIsFull() {
  const trackWidth = 200
  const clampedProgress = 100

  const fillShift = readFillShift(trackWidth, clampedProgress)

  expect(fillShift).toBe(0)
}

function comesFromTheRight() {
  const trackWidth = 200
  const clampedProgress = 40
  const isRightToLeft = true

  const fillShift = readFillShift(trackWidth, clampedProgress, isRightToLeft)

  expect(fillShift).toBe(120)
}

function describeReadFillShift() {
  test('fills from the right when the app reads that way', comesFromTheRight)

  test(
    'returns -120 when the track is 200 and progress is 40',
    returnsNegativeOneTwenty,
  )
  test(
    'returns -200 when the track is 200 and progress is 0',
    returnsNegativeTwoHundred,
  )
  test(
    'returns 0 when the track is 200 and progress is 100',
    returnsZeroWhenProgressIsFull,
  )
}

describe('readFillShift', describeReadFillShift)
