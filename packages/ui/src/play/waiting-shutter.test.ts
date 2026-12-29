import { describe, expect, test } from 'vitest'

import {
  feelPull,
  readGapOfWait,
  readSecondsLeft,
  readStatusAfterPull,
} from './waiting-shutter-lift'

describe('the wait', () => {
  test('the shutter lifts a bit more with every second', () => {
    const gaps = [0, 1, 5, 10].map(function readGap(passedSeconds) {
      return readGapOfWait({ seconds: 10, passedSeconds })
    })
    const sortedGaps = gaps.toSorted(function compareGaps(gap, nextGap) {
      return gap - nextGap
    })

    expect(gaps).toEqual(sortedGaps)
    expect(new Set(gaps).size).toBe(4)
  })

  test('even at the end of the wait most of the app is still covered', () => {
    const gap = readGapOfWait({ seconds: 10, passedSeconds: 10 })
    const gapFarTooLate = readGapOfWait({ seconds: 10, passedSeconds: 900 })

    expect(gap).toBeLessThan(0.4)
    expect(gapFarTooLate).toBe(gap)
  })

  test('the seconds count down and never go below zero', () => {
    expect(readSecondsLeft({ seconds: 10, passedSeconds: 3 })).toBe(7)
    expect(readSecondsLeft({ seconds: 10, passedSeconds: 12 })).toBe(0)
  })

  test('a length that makes no sense means there is no wait', () => {
    expect(readSecondsLeft({ seconds: -5, passedSeconds: 0 })).toBe(0)
    expect(readSecondsLeft({ seconds: Number.NaN, passedSeconds: 0 })).toBe(0)
  })
})

describe('the hand on the shutter', () => {
  test('pulling it down far enough shuts it', () => {
    expect(readStatusAfterPull('waiting', 60)).toBe('shut')
  })

  test('a small pull changes nothing', () => {
    expect(readStatusAfterPull('waiting', 20)).toBe('waiting')
    expect(readStatusAfterPull('shut', -20)).toBe('shut')
  })

  test('nobody can skip the wait by pushing it up', () => {
    expect(readStatusAfterPull('waiting', -400)).toBe('waiting')
    expect(readStatusAfterPull('shut', -400)).toBe('waiting')
    expect(feelPull({ gapAtStart: 0.1, movedDown: -5 })).toBeLessThan(0.25)
  })

  test('it follows the finger down and stops at the floor', () => {
    expect(feelPull({ gapAtStart: 0.3, movedDown: 0.1 })).toBeCloseTo(0.2)
    expect(feelPull({ gapAtStart: 0.3, movedDown: 0.9 })).toBe(0)
  })
})
