import { describe, expect, test } from 'vitest'

import {
  clampThumb,
  readSliderThumbs,
  readThumbAfterAction,
  readThumbAfterKey,
  readThumbDrag,
  replaceThumb,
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

test('a slider whose steps stop short still reaches its end', function reachesTheEnd() {
  expect(clampThumb(10, 0, 10, 3)).toBe(10)
})

test('one step back from the highest number skips no step', function stepsBack() {
  const short = { min: 0, max: 10, step: 3 }

  expect(
    readThumbAfterAction({ ...short, thumb: 10, action: 'decrement' }),
  ).toBe(9)
  expect(
    readThumbAfterAction({ ...short, thumb: 9, action: 'decrement' }),
  ).toBe(6)
  expect(
    readThumbAfterAction({ ...short, thumb: 9, action: 'increment' }),
  ).toBe(10)
})

test('a number between two steps goes to the next one', function goesToTheNext() {
  const short = { thumb: 5, min: 0, max: 10, step: 3 }

  expect(readThumbAfterAction({ ...short, action: 'increment' })).toBe(6)
  expect(readThumbAfterAction({ ...short, action: 'decrement' })).toBe(3)
})

test('a small step is never skipped or repeated', function countsSmallSteps() {
  const small = { min: 0, max: 1, step: 0.1 }

  expect(
    readThumbAfterAction({ ...small, thumb: 0.3, action: 'increment' }),
  ).toBe(0.4)
  expect(
    readThumbAfterAction({ ...small, thumb: 0.3, action: 'decrement' }),
  ).toBe(0.2)
  expect(
    readThumbAfterAction({ ...small, thumb: 0.7, action: 'decrement' }),
  ).toBe(0.6)
})

test('small steps send the number that belongs to the step', function sendsShortNumbers() {
  expect(clampThumb(0.3, 0, 1, 0.1)).toBe(0.3)
  expect(clampThumb(0.7, 0, 1, 0.1)).toBe(0.7)
  expect(clampThumb(0.15, 0.05, 1, 0.1)).toBe(0.15)
})

describe('a slider with two thumbs', function describeTwoThumbs() {
  function dragTo(
    across: number,
    thumbs: readonly number[],
    thumbIndex: number | null = null,
  ) {
    return readThumbDrag({
      isRightToLeft: false,
      thumbs,
      min: 0,
      max: 100,
      step: 1,
      orientation: 'horizontal',
      trackLayout: { width: 100, height: 20 },
      pointer: { across, down: 0 },
      thumbIndex,
    })
  }

  test('a thumb stops at the other one', function stopsAtTheOther() {
    expect(replaceThumb([20, 50], 0, 70)).toEqual([50, 50])
    expect(replaceThumb([20, 50], 1, 10)).toEqual([20, 20])
    expect(dragTo(70, [20, 50], 0)?.nextThumbs).toEqual([50, 50])
  })

  test('one thumb goes anywhere on the slider', function goesAnywhere() {
    expect(replaceThumb([20], 0, 70)).toEqual([70])
  })

  test('thumbs on one spot part the way the finger goes', function partTheWayItGoes() {
    expect(dragTo(70, [0, 0])?.nextThumbs).toEqual([0, 70])
    expect(dragTo(30, [50, 50])?.nextThumbs).toEqual([30, 50])
  })

  test('a finger resting on both thumbs picks neither yet', function waitsForAWay() {
    expect(dragTo(50, [50, 50])).toBeNull()
  })
})
