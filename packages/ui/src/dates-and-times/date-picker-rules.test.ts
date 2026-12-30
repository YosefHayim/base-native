import { describe, expect, test } from 'vitest'

import {
  isSameSpan,
  isSpanAllowed,
  joinDayAndTime,
  readLastDays,
  readTimeLimits,
  writeLongDay,
  writeSpokenDay,
} from './date-picker-rules'

const opening = new Date(2027, 2, 8, 10, 30)
const closing = new Date(2027, 2, 12, 16, 0)
const limits = { minDate: opening, maxDate: closing, minuteStep: 15 }

const nineInTheMorning = 9 * 60
const sixInTheEvening = 18 * 60

describe('a range of the app', function describeRange() {
  const trip = { from: new Date(2027, 2, 8), to: new Date(2027, 2, 12) }

  test('is the same one at another time of the day', function ignoreTime() {
    expect(isSameSpan(trip, { from: opening, to: closing })).toBe(true)
  })

  test('is another one without its last day', function noticeLastDay() {
    expect(isSameSpan(trip, { from: opening, to: null })).toBe(false)
    expect(isSameSpan(trip, null)).toBe(false)
  })

  test('is empty with and without the object around it', function noticeEmpty() {
    expect(isSameSpan(null, { from: null, to: null })).toBe(true)
  })
})

describe('a day with a time', function describeMoment() {
  test('become one moment', function joinMoment() {
    const tuesday = new Date(2027, 2, 9)

    expect(joinDayAndTime(tuesday, nineInTheMorning, limits)).toEqual(
      new Date(2027, 2, 9, 9, 0),
    )
  })

  test('on the first day never starts before the earliest time', function keepStart() {
    const firstDay = new Date(2027, 2, 8)

    expect(joinDayAndTime(firstDay, nineInTheMorning, limits)).toEqual(opening)
  })

  test('on the last day never goes past the latest time', function keepEnd() {
    const lastDay = new Date(2027, 2, 12)

    expect(joinDayAndTime(lastDay, sixInTheEvening, limits)).toEqual(closing)
  })

  test('has the whole last day when that day has no time', function keepLastDay() {
    const lastDay = new Date(2027, 2, 12)

    const timeLimits = readTimeLimits(lastDay, {
      maxDate: lastDay,
      minuteStep: 15,
    })

    expect(timeLimits.latest).toBeNull()
  })
})

describe('the last days', function describeLastDays() {
  test('end today, count today as one of them and have no time', function countToday() {
    const thisEvening = new Date(2027, 2, 3, 18, 45)

    expect(readLastDays(7, thisEvening)).toEqual({
      from: new Date(2027, 1, 25),
      to: new Date(2027, 2, 3),
    })
  })

  test('are today alone when it is one day', function pickToday() {
    const today = new Date(2027, 2, 3)

    expect(readLastDays(1, today)).toEqual({ from: today, to: today })
  })

  test('can only be chosen when none of them is forbidden', function keepLimits() {
    const today = new Date(2027, 2, 10)
    const lastDays = readLastDays(7, today)

    expect(isSpanAllowed(lastDays, {})).toBe(true)
    expect(isSpanAllowed(lastDays, { maxDate: today })).toBe(true)
    expect(isSpanAllowed(lastDays, { minDate: opening })).toBe(false)
    expect(isSpanAllowed(lastDays, { maxDate: opening })).toBe(false)
  })
})

test('a day is read out with its weekday, because the leaf is only seen', function sayWeekday() {
  const day = new Date(2027, 2, 9)

  expect(writeLongDay(day, 'en-US')).toBe('March 9, 2027')
  expect(writeSpokenDay(day, 'en-US')).toBe('Tuesday, March 9, 2027')
})
