import { describe, expect, test } from 'vitest'

import {
  copyDayHours,
  hasHoursProblem,
  listDaysFrom,
  listHoursProblems,
  readOpenStatus,
  suggestMoreHours,
  type WeekDay,
  type WeekHours,
} from './weekly-hours-rules'

const morning = { opens: '09:00', closes: '13:00' }
const afternoon = { opens: '14:00', closes: '18:00' }
const lateNight = { opens: '20:00', closes: '02:00' }
const wholeDay = { opens: '00:00', closes: '00:00' }

function readStatus(weekHours: WeekHours, day: WeekDay, clockTime: string) {
  const [hours, minutes] = clockTime.split(':')
  const minute = Number(hours) * 60 + Number(minutes)

  return readOpenStatus(weekHours, { day, minute })
}

describe('hours that can be saved', function describeProblems() {
  test('a break between two openings is fine', function allowsABreak() {
    const monday = { monday: [morning, afternoon] }

    expect(hasHoursProblem(monday)).toBe(false)
  })

  test('openings may touch, and may not share time', function refusesOverlap() {
    const touching = { opens: '13:00', closes: '15:00' }
    const overlapping = { opens: '12:45', closes: '15:00' }

    expect(hasHoursProblem({ monday: [morning, touching] })).toBe(false)
    expect(
      listHoursProblems({ monday: [morning, overlapping] }, 'monday'),
    ).toEqual(['overlap', 'overlap'])
  })

  test('an opening that ends when it starts is refused', function refusesNoLength() {
    const noLength = { opens: '10:00', closes: '10:00' }

    expect(listHoursProblems({ monday: [noLength] }, 'monday')).toEqual([
      'same-time',
    ])
  })

  test('midnight to midnight is the whole day', function allowsWholeDay() {
    expect(hasHoursProblem({ monday: [wholeDay], tuesday: [wholeDay] })).toBe(
      false,
    )
  })

  test('a night may not run into the first opening of the next day', function refusesLongNight() {
    const earlyMorning = { opens: '01:00', closes: '05:00' }
    const rightAfter = { opens: '02:00', closes: '05:00' }

    expect(
      listHoursProblems(
        { friday: [lateNight], saturday: [earlyMorning] },
        'friday',
      ),
    ).toEqual(['runs-into-next-day'])
    expect(
      hasHoursProblem({ friday: [lateNight], saturday: [rightAfter] }),
    ).toBe(false)
  })

  test('the night of Saturday runs into Sunday', function closesTheWeek() {
    const sundayNight = { opens: '00:30', closes: '05:00' }

    expect(
      hasHoursProblem({ saturday: [lateNight], sunday: [sundayNight] }),
    ).toBe(true)
  })
})

describe('what a customer is told', function describeStatus() {
  test('open until the end of this opening, not of the day', function saysUntilTheBreak() {
    expect(
      readStatus({ monday: [morning, afternoon] }, 'monday', '10:00'),
    ).toEqual({
      kind: 'open',
      closes: { day: 'monday', minute: 13 * 60 },
      isWithinOneDay: true,
    })
  })

  test('the closing minute itself is closed', function closesOnTime() {
    expect(
      readStatus({ monday: [morning, afternoon] }, 'monday', '13:00'),
    ).toEqual({
      kind: 'closed',
      opens: { day: 'monday', minute: 14 * 60 },
      isToday: true,
    })
  })

  test('Friday night is still open on Saturday morning', function staysOpenPastMidnight() {
    expect(
      readStatus({ friday: [lateNight] }, 'saturday', '01:30'),
    ).toMatchObject({ kind: 'open', closes: { day: 'saturday', minute: 120 } })
  })

  test('Saturday night is still open on Sunday morning', function staysOpenIntoNextWeek() {
    expect(
      readStatus({ saturday: [lateNight] }, 'sunday', '01:30'),
    ).toMatchObject({ kind: 'open' })
  })

  test('two openings that meet at midnight are one', function joinsAtMidnight() {
    const evening = { opens: '18:00', closes: '00:00' }
    const night = { opens: '00:00', closes: '04:00' }

    expect(
      readStatus({ friday: [evening], saturday: [night] }, 'friday', '19:00'),
    ).toMatchObject({ closes: { day: 'saturday', minute: 240 } })
  })

  test('a closed weekend names the day it opens again', function skipsClosedDays() {
    expect(
      readStatus({ monday: [morning], friday: [morning] }, 'friday', '15:00'),
    ).toEqual({
      kind: 'closed',
      opens: { day: 'monday', minute: 9 * 60 },
      isToday: false,
    })
  })

  test('a week without a pause never closes, and an empty one never opens', function knowsTheExtremes() {
    const days = listDaysFrom('sunday')
    const wholeWeek = copyDayHours({ sunday: [wholeDay] }, 'sunday', days)

    expect(readStatus(wholeWeek, 'tuesday', '12:00')).toEqual({
      kind: 'always-open',
    })
    expect(readStatus({}, 'tuesday', '12:00')).toEqual({
      kind: 'always-closed',
    })
  })
})

describe('filling the week', function describeFilling() {
  test('copying a day leaves the other days alone', function copiesOnlyChosenDays() {
    const weekHours = { monday: [morning], sunday: [afternoon] }

    expect(copyDayHours(weekHours, 'monday', ['tuesday'])).toEqual({
      monday: [morning],
      tuesday: [morning],
      sunday: [afternoon],
    })
  })

  test('more hours start after the last ones and never overlap', function suggestsFreeHours() {
    const lateDay = { opens: '09:00', closes: '21:00' }

    expect(suggestMoreHours([afternoon, morning])).toEqual({
      opens: '19:00',
      closes: '23:00',
    })
    expect(suggestMoreHours([lateDay])).toEqual({
      opens: '22:00',
      closes: '00:00',
    })
    expect(suggestMoreHours([lateNight])).toBeNull()
  })

  test('the week starts on the chosen day', function startsOnMonday() {
    expect(listDaysFrom('monday')).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ])
  })
})
