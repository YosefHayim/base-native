import { describe, expect, test } from 'vitest'

import {
  readFlickSpeed,
  readRollDistance,
  readRollMilliseconds,
} from './wheel-picker-roll'

const flick = [
  { at: 0, travel: 0 },
  { at: 100, travel: 10 },
  { at: 120, travel: 50 },
  { at: 140, travel: 90 },
]

describe('a flicked wheel', function describeFlick() {
  test('goes on as fast as the finger let go', function keepSpeed() {
    expect(readFlickSpeed(flick, 145)).toBe(2)
  })

  test('stays put when the finger rested first', function restFirst() {
    expect(readFlickSpeed(flick, 400)).toBe(0)
    expect(readFlickSpeed([{ at: 0, travel: 5 }], 10)).toBe(0)
  })

  test('never runs away, up or down', function holdBack() {
    const start = { at: 0, travel: 0 }

    expect(readFlickSpeed([start, { at: 1, travel: 90 }], 1)).toBe(5)
    expect(readFlickSpeed([start, { at: 1, travel: -90 }], 1)).toBe(-5)
  })

  test('rolls further after a faster flick', function rollFurther() {
    expect(readRollDistance(2)).toBeGreaterThan(readRollDistance(1))
    expect(readRollDistance(-1)).toBeLessThan(0)
  })

  test('takes longer for a longer way, within bounds', function takeTime() {
    expect(readRollMilliseconds(320, 1)).toBe(960)
    expect(readRollMilliseconds(-320, -1)).toBe(960)
    expect(readRollMilliseconds(10, 1)).toBe(200)
    expect(readRollMilliseconds(900, 0.1)).toBe(1100)
    expect(readRollMilliseconds(12, 0)).toBe(200)
  })
})
