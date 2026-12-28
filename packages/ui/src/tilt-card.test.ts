import { describe, expect, test } from 'vitest'

import {
  type PhoneAngle,
  readLayerShift,
  readLeanAt,
  readPhoneLean,
  settleRestingAngle,
} from './tilt-card-lean'

const box = { left: 100, top: 50, width: 200, height: 100 }

describe('under a finger or the mouse', function describeFinger() {
  test('in the middle the card is flat', function staysFlat() {
    expect(readLeanAt({ x: 200, y: 100 }, box)).toEqual({ across: 0, down: 0 })
  })

  test('the corner under the finger goes down', function leansToFinger() {
    expect(readLeanAt({ x: 300, y: 50 }, box)).toEqual({ across: 1, down: -1 })
    expect(readLeanAt({ x: 150, y: 125 }, box)).toEqual({
      across: -0.5,
      down: 0.5,
    })
  })

  test('a finger that slides off the card leans it no further', function hasLimit() {
    expect(readLeanAt({ x: 900, y: 100 }, box).across).toBe(1)
  })

  test('a card without a size stays flat', function needsSize() {
    const emptyBox = { left: 0, top: 0, width: 0, height: 0 }

    expect(readLeanAt({ x: 5, y: 5 }, emptyBox)).toEqual({ across: 0, down: 0 })
  })
})

describe('with the sensor of the phone', function describePhone() {
  test('the way it is held at first is flat', function startsFlat() {
    const held = { across: 4, down: 41 }

    expect(readPhoneLean({ angle: held, restingAngle: held })).toEqual({
      across: 0,
      down: 0,
    })
  })

  test('a turn of 11 degrees leans it halfway, 22 and more all the way', function leansWithPhone() {
    const restingAngle = { across: 0, down: 40 }

    expect(
      readPhoneLean({ angle: { across: 11, down: 40 }, restingAngle }).across,
    ).toBe(0.5)
    expect(
      readPhoneLean({ angle: { across: 60, down: 40 }, restingAngle }).across,
    ).toBe(1)
  })

  test('it does not flip over where the degrees start again', function turnsShortWay() {
    const lean = readPhoneLean({
      angle: { across: -179, down: 0 },
      restingAngle: { across: 179, down: 0 },
    })

    const leanBack = readPhoneLean({
      angle: { across: 179, down: 0 },
      restingAngle: { across: -179, down: 0 },
    })

    expect(lean.across).toBeCloseTo(2 / 22)
    expect(leanBack.across).toBeCloseTo(-2 / 22)
  })

  test('held in a new way for a few seconds, it lies flat again', function settles() {
    const angle: PhoneAngle = { across: 0, down: 60 }
    let restingAngle: PhoneAngle = { across: 0, down: 40 }

    expect(readPhoneLean({ angle, restingAngle }).down).toBeGreaterThan(0.9)

    // Five seconds with sixty readings in each.
    let readingsLeft = 5 * 60

    while (readingsLeft > 0) {
      restingAngle = settleRestingAngle({ angle, restingAngle })
      readingsLeft -= 1
    }

    expect(readPhoneLean({ angle, restingAngle }).down).toBeLessThan(0.02)
  })
})

test('a higher layer moves further, and one below the card the other way', function movesLayers() {
  expect(readLayerShift(60, 8)).toBeCloseTo(8.35, 1)
  expect(readLayerShift(30, 8)).toBeCloseTo(4.18, 1)
  expect(readLayerShift(-30, 8)).toBeLessThan(0)
  expect(readLayerShift(60, 0)).toBe(0)
})
