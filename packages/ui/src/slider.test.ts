import { describe, expect, test } from 'vitest'

import {
  clampThumb,
  readSliderThumbs,
  readThumbAfterAction,
  readThumbAfterKey,
} from './slider'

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

test('a screen reader on a phone moves the slider one step', function adjustsOneStep() {
  const volume = { thumb: 60, min: 0, max: 100, step: 5 }

  expect(readThumbAfterAction({ ...volume, action: 'increment' })).toBe(65)
  expect(readThumbAfterAction({ ...volume, action: 'decrement' })).toBe(55)
  expect(readThumbAfterAction({ ...volume, action: 'activate' })).toBe(60)
})

describe('the slider with a keyboard', function describeKeys() {
  const volume = { thumb: 60, min: 0, max: 100, step: 5, isRightToLeft: false }

  function press(key: string, slider = volume) {
    return readThumbAfterKey({ ...slider, key })
  }

  test('an arrow moves the value one step', function movesOneStep() {
    expect(press('ArrowRight')).toBe(65)
    expect(press('ArrowUp')).toBe(65)
    expect(press('ArrowLeft')).toBe(55)
    expect(press('ArrowDown')).toBe(55)
  })

  test('from right to left the value grows to the left', function followsTheEye() {
    const turned = { ...volume, isRightToLeft: true }

    expect(press('ArrowLeft', turned)).toBe(65)
    expect(press('ArrowRight', turned)).toBe(55)
    expect(press('ArrowUp', turned)).toBe(65)
  })

  test('Home and End go to the ends', function goesToTheEnds() {
    expect(press('Home')).toBe(0)
    expect(press('End')).toBe(100)
  })

  test('the value never leaves the slider', function staysInside() {
    expect(press('ArrowRight', { ...volume, thumb: 100 })).toBe(100)
  })

  test('a slider without steps still moves', function movesWithoutSteps() {
    expect(press('ArrowRight', { ...volume, step: 0 })).toBe(61)
  })

  test('another key is left to the page', function leavesOtherKeys() {
    expect(press('Tab')).toBeNull()
  })
})
