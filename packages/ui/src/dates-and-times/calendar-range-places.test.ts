import { describe, expect, test } from 'vitest'

import { listMonthWeeks } from './calendar-days'
import {
  canRangeGrow,
  createRestingRange,
  listTouchedDays,
  moveRange,
  readRangeStretch,
  readShownDays,
  splitIntoWeeks,
} from './calendar-range-places'

// May 2027 starts on a Saturday, so it needs six weeks.
const may = new Date(2027, 4, 1)
const sixWeeks = listMonthWeeks(may, true, 'sunday')
const onlyMay = listMonthWeeks(may, false, 'sunday')
const whole = readShownDays(sixWeeks)

function readMayRange(from: Date, to: Date | null) {
  return readRangeStretch(sixWeeks, { from, to })
}

describe('the end of a range on its way', function describeEnd() {
  test('between two days it lies over both, and each keeps its place', function liesOverBoth() {
    const [piece] = splitIntoWeeks({ start: 9.25, end: 10.25 }, whole)

    expect(piece && listTouchedDays(piece)).toEqual([
      { place: 9, start: -0.25 },
      { place: 10, start: 0.75 },
    ])
  })

  test('on a day it lies over that day alone', function liesOverOne() {
    const [piece] = splitIntoWeeks({ start: 13, end: 14 }, whole)

    expect(piece && listTouchedDays(piece)).toEqual([{ place: 13, start: 0 }])
  })
})

describe('the band of a range', function describeBand() {
  test('it reaches from its first day to the end of its last one', function reaches() {
    const stretch = readMayRange(new Date(2027, 4, 3), new Date(2027, 4, 5))

    expect(stretch).toEqual({ start: 8, end: 11 })
  })

  test('one chosen day is one day long', function isOneDay() {
    const stretch = readMayRange(new Date(2027, 4, 1), null)

    expect(stretch).toEqual({ start: 6, end: 7 })
  })

  test('from another month it runs off the grid', function runsOff() {
    const stretch = readMayRange(new Date(2027, 1, 1), new Date(2027, 8, 1))

    expect(stretch).toEqual({ start: -1, end: 43 })
  })

  test('a range of another month does not show', function staysAway() {
    const stretch = readMayRange(new Date(2027, 7, 1), new Date(2027, 7, 9))

    expect(stretch).toBeNull()
  })

  test('six weeks break it into six pieces, round only at its two ends', function breaks() {
    const stretch = readMayRange(new Date(2027, 4, 1), new Date(2027, 4, 30))

    if (stretch == null) {
      throw new Error('The range is not shown.')
    }

    const pieces = splitIntoWeeks(stretch, readShownDays(sixWeeks))

    expect(pieces).toHaveLength(6)
    expect(pieces[0]).toEqual({
      week: 0,
      start: 6,
      length: 1,
      hasStart: true,
      hasEnd: false,
    })
    expect(pieces[5]).toEqual({
      week: 5,
      start: 0,
      length: 1,
      hasStart: false,
      hasEnd: true,
    })
  })

  test('it leaves out the empty places before the first day', function leavesOut() {
    const pieces = splitIntoWeeks({ start: -1, end: 8 }, readShownDays(onlyMay))

    expect(pieces[0]?.start).toBe(6)
    expect(pieces[0]?.hasStart).toBe(false)
  })
})

describe('a range that changes', function describeChange() {
  test('it grows from its end while its first day stays', function growsFromEnd() {
    const goal = { start: 8, end: 20 }
    const pose = moveRange({
      pose: createRestingRange({ start: 8, end: 9 }),
      goal,
      seconds: 1 / 60,
    })

    expect(pose.start.at).toBe(8)
    expect(pose.end.at).toBeGreaterThan(9)
    expect(pose.end.at).toBeLessThan(20)
  })

  test('another range somewhere else does not grow out of the last one', function startsAnew() {
    const last = { start: 8, end: 12 }

    expect(canRangeGrow(last, { start: 8, end: 20 })).toBe(true)
    expect(canRangeGrow(last, { start: 9, end: 10 })).toBe(true)
    expect(canRangeGrow(last, { start: 20, end: 21 })).toBe(false)
    expect(canRangeGrow(null, { start: 8, end: 9 })).toBe(false)
  })
})
