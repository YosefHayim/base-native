import { describe, expect, test } from 'vitest'

import { readKeyedRating, readTouchedRating } from './rating-stars-rules'

const stars = {
  starSide: 20,
  starGap: 10,
  step: 1,
  isRightToLeft: false,
} as const

describe('the rating under a finger', function describeTouches() {
  test('a touch on the third star gives three', function touchThirdStar() {
    expect(readTouchedRating({ ...stars, touchedX: 65 })).toBe(3)
  })

  test('with halves, the first half of a star gives a half', function touchHalf() {
    const touch = { ...stars, step: 0.5 } as const

    expect(readTouchedRating({ ...touch, touchedX: 65 })).toBe(2.5)
    expect(readTouchedRating({ ...touch, touchedX: 75 })).toBe(3)
  })

  test('the gap after a star still belongs to that star', function touchGap() {
    expect(readTouchedRating({ ...stars, step: 0.5, touchedX: 28 })).toBe(1)
  })

  test('sliding off before the first star clears the rating', function slideOff() {
    expect(readTouchedRating({ ...stars, touchedX: -1 })).toBe(0)
  })

  test('sliding past the last star stays at five', function slidePast() {
    expect(readTouchedRating({ ...stars, touchedX: 400 })).toBe(5)
  })

  test('from right to left, the first star is on the right', function touchRight() {
    const touch = { ...stars, isRightToLeft: true }

    expect(readTouchedRating({ ...touch, touchedX: 135 })).toBe(1)
    expect(readTouchedRating({ ...touch, touchedX: 145 })).toBe(0)
  })
})

describe('the rating after a key', function describeKeys() {
  const press = { rating: 3, step: 0.5, isRightToLeft: false } as const

  test('arrows move by one step and stop at the ends', function pressArrows() {
    expect(readKeyedRating({ ...press, key: 'ArrowRight' })).toBe(3.5)
    expect(readKeyedRating({ ...press, key: 'ArrowDown' })).toBe(2.5)
    expect(readKeyedRating({ ...press, key: 'ArrowUp', rating: 5 })).toBe(5)
    expect(readKeyedRating({ ...press, key: 'ArrowLeft', rating: 0 })).toBe(0)
  })

  test('from right to left, the left arrow adds stars', function pressLeft() {
    const turnedPress = { ...press, isRightToLeft: true }

    expect(readKeyedRating({ ...turnedPress, key: 'ArrowLeft' })).toBe(3.5)
  })

  test('a number key gives that many stars', function pressNumber() {
    expect(readKeyedRating({ ...press, key: '4' })).toBe(4)
    expect(readKeyedRating({ ...press, key: '0' })).toBe(0)
    expect(readKeyedRating({ ...press, key: 'End' })).toBe(5)
  })

  test('other keys are left to the page', function pressTab() {
    expect(readKeyedRating({ ...press, key: 'Tab' })).toBeNull()
  })
})
