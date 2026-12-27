import { describe, expect, test } from 'vitest'

import { joinDayAndTime, readTimeLimits } from './date-picker-rules'

const opening = new Date(2027, 2, 8, 10, 30)
const closing = new Date(2027, 2, 12, 16, 0)
const limits = { minDate: opening, maxDate: closing, minuteStep: 15 }

const nineInTheMorning = 9 * 60
const sixInTheEvening = 18 * 60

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
