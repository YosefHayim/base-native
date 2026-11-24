import { describe, expect, test } from 'vitest'

import { clampThumb, readSliderThumbs } from './slider-logic'

function returnsThePassedThumbs() {
  const thumbs = readSliderThumbs([25], [0, 100], 0, 100)

  expect(thumbs).toEqual([25])
}

function returnsThePassedDefault() {
  const thumbs = readSliderThumbs(null, [15, 45], 0, 100)

  expect(thumbs).toEqual([15, 45])
}

function returnsTheEndsWhenBothAreMissing() {
  const thumbs = readSliderThumbs(null, null, 2, 8)

  expect(thumbs).toEqual([2, 8])
}

function describeReadSliderThumbs() {
  test('returns the passed thumbs', returnsThePassedThumbs)
  test('returns the passed default', returnsThePassedDefault)
  test(
    'returns the minimum and the maximum when both are missing',
    returnsTheEndsWhenBothAreMissing,
  )
}

describe('readSliderThumbs', describeReadSliderThumbs)

function returnsTheMinimumWhenBelowIt() {
  const thumb = clampThumb(2, 10, 100, 1)

  expect(thumb).toBe(10)
}

function returnsTheMaximumWhenAboveIt() {
  const thumb = clampThumb(108, 0, 100, 10)

  expect(thumb).toBe(100)
}

function snapsToTheStep() {
  const thumb = clampThumb(42, 0, 100, 10)

  expect(thumb).toBe(40)
}

function returnsTheMaximumWhenTheStepWouldPassIt() {
  const thumb = clampThumb(10, 0, 10, 6)

  expect(thumb).toBe(10)
}

function keepsTheThumbWhenTheStepIsFlat() {
  const thumb = clampThumb(40, 0, 100, 0)

  expect(thumb).toBe(40)
}

function describeClampThumb() {
  test(
    'returns the minimum when the thumb is below it',
    returnsTheMinimumWhenBelowIt,
  )
  test(
    'returns the maximum when the thumb is above it',
    returnsTheMaximumWhenAboveIt,
  )
  test('snaps to the step', snapsToTheStep)
  test('keeps the thumb when the step is flat', keepsTheThumbWhenTheStepIsFlat)
  test(
    'returns the maximum when a step would pass it',
    returnsTheMaximumWhenTheStepWouldPassIt,
  )
}

describe('clampThumb', describeClampThumb)
