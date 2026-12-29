import { describe, expect, test } from 'vitest'

import {
  pickEngravedSize,
  pickLandingHalfTurns,
  readSide,
  readVisibleSide,
} from './turning-medal-rules'

function land(at: number, speed: number) {
  return pickLandingHalfTurns({ turn: { at, speed }, halfTurnsBefore: 0 })
}

describe('letting go of the medal', () => {
  test('it lies down on the side that is nearer', () => {
    expect(readSide(land(70, 0))).toBe('front')
    expect(readSide(land(110, 0))).toBe('back')
  })

  test('a short flick turns it once, in the direction of the finger', () => {
    expect(land(10, 240)).toBe(1)
    expect(land(-10, -240)).toBe(-1)
  })

  test('a harder push takes it around more often', () => {
    expect(land(20, 2400)).toBeGreaterThan(land(20, 900))
  })
})

test('the reader sees the back from a quarter turn on, in both directions', () => {
  expect(readVisibleSide(80)).toBe('front')
  expect(readVisibleSide(100)).toBe('back')
  expect(readVisibleSide(-100)).toBe('back')
  expect(readVisibleSide(360)).toBe('front')
})

test('a long record is engraved smaller instead of being cut', () => {
  const short = pickEngravedSize({
    text: '3:41:08',
    roomWidth: 120,
    largestSize: 30,
  })
  const long = pickEngravedSize({
    text: '1,248,300 steps',
    roomWidth: 120,
    largestSize: 30,
  })

  expect(short).toBeGreaterThan(long)
  expect(long * 0.6 * 15).toBeLessThanOrEqual(120.01)
})
