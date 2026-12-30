import { describe, expect, test } from 'vitest'

import {
  moveSpin,
  pickEngravedSize,
  pickLandingHalfTurns,
  pickStopHalfTurns,
  readSide,
  readVisibleSide,
} from './turning-medal-rules'

function land(at: number, speed: number) {
  return pickLandingHalfTurns({ at, speed })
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

describe('a medal that keeps turning', () => {
  test('it makes a round in about twelve seconds', () => {
    let turn = { at: 0, speed: 30 }

    for (const _frame of Array.from({ length: 720 })) {
      turn = moveSpin({ turn, seconds: 1 / 60 })
    }

    expect(Math.round(turn.at)).toBe(360)
  })

  test('a hard throw dies down to the slow turn again', () => {
    let turn = { at: 0, speed: 900 }

    for (const _frame of Array.from({ length: 600 })) {
      turn = moveSpin({ turn, seconds: 1 / 60 })
    }

    expect(Math.round(turn.speed)).toBe(30)
  })

  test('asked to show a side, it goes on to the next place with that side', () => {
    expect(readSide(pickStopHalfTurns({ degrees: 370, side: 'back' }))).toBe(
      'back',
    )
    expect(pickStopHalfTurns({ degrees: 370, side: 'front' })).toBe(4)
  })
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
