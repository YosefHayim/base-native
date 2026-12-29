import { describe, expect, it } from 'vitest'

import {
  hasAllowedDay,
  isDayAllowed,
  pickCaptionDay,
  readDayKey,
  startOfWeek,
} from './week-strip-days'

const wednesday = new Date(2027, 2, 10)

describe('week strip days', function describeWeekStripDays() {
  it('starts the week on the chosen weekday', function startsWeek() {
    expect(readDayKey(startOfWeek(wednesday, 0))).toBe('2027-03-07')
    expect(readDayKey(startOfWeek(wednesday, 1))).toBe('2027-03-08')
    expect(readDayKey(startOfWeek(wednesday, 4))).toBe('2027-03-04')
  })

  it('allows the first and last day of the limits', function allowsEnds() {
    const limits = { minDate: wednesday, maxDate: new Date(2027, 2, 12, 9) }

    expect(isDayAllowed(new Date(2027, 2, 10, 0), limits)).toBe(true)
    expect(isDayAllowed(new Date(2027, 2, 12, 23), limits)).toBe(true)
    expect(isDayAllowed(new Date(2027, 2, 9), limits)).toBe(false)
    expect(isDayAllowed(new Date(2027, 2, 13), limits)).toBe(false)
  })

  it('opens a week with at least one allowed day', function opensWeek() {
    const limits = { minDate: new Date(2027, 2, 13) }

    expect(hasAllowedDay(new Date(2027, 2, 7), limits)).toBe(true)
    expect(hasAllowedDay(new Date(2027, 1, 28), limits)).toBe(false)
  })

  it('names the chosen day month while it is shown', function namesMonth() {
    const weekStart = new Date(2027, 2, 29)
    const chosen = new Date(2027, 2, 30)

    expect(pickCaptionDay(weekStart, chosen).getMonth()).toBe(2)
    expect(pickCaptionDay(weekStart, null).getMonth()).toBe(3)
  })
})
