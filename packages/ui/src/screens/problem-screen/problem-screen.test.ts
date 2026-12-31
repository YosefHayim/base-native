import { describe, expect, test } from 'vitest'

import {
  countMinutesLeft,
  isSameDay,
  pickSecondsUntilNextTry,
} from './problem-screen-waits'

const now = new Date(2026, 11, 27, 14, 0, 0)

describe('waiting for the network', function describeTries() {
  test('waits twice as long after every failed try', function waitsLonger() {
    const waits = [0, 1, 2, 3].map(pickSecondsUntilNextTry)

    expect(waits).toEqual([5, 10, 20, 40])
  })

  test('never waits longer than a minute', function staysUnderAMinute() {
    expect(pickSecondsUntilNextTry(4)).toBe(60)
    expect(pickSecondsUntilNextTry(50)).toBe(60)
  })
})

describe('waiting for the end of the maintenance', function describeEnd() {
  test('never promises less time than is left', function roundsUp() {
    const backAt = new Date(2026, 11, 27, 14, 29, 10)

    expect(countMinutesLeft(backAt, now)).toBe(30)
  })

  test('has no minutes left once the time has passed', function staysAtZero() {
    const backAt = new Date(2026, 11, 27, 13, 0, 0)

    expect(countMinutesLeft(backAt, now)).toBe(0)
  })

  test('knows when the time belongs to another day', function comparesDays() {
    expect(isSameDay(new Date(2026, 11, 27, 23, 59), now)).toBe(true)
    expect(isSameDay(new Date(2026, 11, 28, 0, 1), now)).toBe(false)
  })
})
