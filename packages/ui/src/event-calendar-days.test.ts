import { afterEach, describe, expect, it, vi } from 'vitest'

import { listMonthWeeks } from './calendar-days'
import {
  cutIntoPieces,
  limitBars,
  listEventsOfDay,
  placeBars,
} from './event-calendar-places'
import { type CalendarEvent, isDayLong } from './event-calendar-times'
import { listWeekDays, startOfWeek } from './week-strip-days'

interface ChangeOfClocks {
  zone: string
  // Minutes behind Greenwich in the middle of January.
  winterOffset: number
  month: number
  date: number
}

// Both days a year, west and east of Greenwich. In Cairo the clocks change at
// midnight, so one day of the year begins at one o'clock.
const CHANGES_OF_CLOCKS: readonly ChangeOfClocks[] = [
  { zone: 'America/Los_Angeles', winterOffset: 480, month: 2, date: 14 },
  { zone: 'America/Los_Angeles', winterOffset: 480, month: 10, date: 7 },
  { zone: 'Europe/Vienna', winterOffset: -60, month: 2, date: 28 },
  { zone: 'Europe/Vienna', winterOffset: -60, month: 9, date: 31 },
  { zone: 'Africa/Cairo', winterOffset: -120, month: 3, date: 30 },
  { zone: 'Africa/Cairo', winterOffset: -120, month: 9, date: 29 },
  { zone: 'Pacific/Auckland', winterOffset: -780, month: 3, date: 4 },
  { zone: 'Pacific/Auckland', winterOffset: -780, month: 8, date: 26 },
]

const LANE_LIMIT = 3

// A fair over three days, a day with more events than it can show, and early
// and late events, all around the night the clocks change.
function listEventsAround(month: number, date: number): CalendarEvent[] {
  function at(dayOffset: number, hour: number, minute = 0) {
    return new Date(2027, month, date + dayOffset, hour, minute)
  }

  function makeEvent(id: string, from: Date, to: Date): CalendarEvent {
    return { id, title: id, from, to }
  }

  return [
    { ...makeEvent('fair', at(-1, 0), at(1, 0)), allDay: true },
    { ...makeEvent('holiday', at(-4, 0), at(0, 0)), allDay: true },
    makeEvent('early', at(0, 0, 15), at(0, 0, 45)),
    makeEvent('breakfast', at(0, 7), at(0, 8)),
    makeEvent('lunch', at(0, 12, 30), at(0, 13, 30)),
    makeEvent('late', at(0, 23), at(0, 23, 45)),
    makeEvent('day before', at(-1, 23), at(-1, 23, 30)),
    makeEvent('day after', at(1, 0, 30), at(1, 1)),
    makeEvent('packing', at(1, 9), at(1, 10)),
    makeEvent('till midnight', at(1, 22), at(2, 0)),
  ]
}

function readIds(events: readonly CalendarEvent[]): string[] {
  return events
    .map(function readId({ id }) {
      return id
    })
    .sort()
}

function listMonthDays(day: Date): Date[][] {
  return listMonthWeeks(day, true, 'monday').map(function readDays(cells) {
    return cells.map(function readDay(cell) {
      return cell.day
    })
  })
}

function hasSameDate(one: Date, other: Date): boolean {
  return one.getMonth() == other.getMonth() && one.getDate() == other.getDate()
}

// What the hours show for a day: bars in the all-day row and pieces below.
function listIdsInHours(
  events: readonly CalendarEvent[],
  days: readonly Date[],
  column: number,
): string[] {
  const bars = placeBars(events.filter(isDayLong), days).filter(
    function isOnDay({ firstColumn, lastColumn }) {
      return firstColumn <= column && column <= lastColumn
    },
  )
  const pieces = cutIntoPieces(events, days).filter(function isOnDay(piece) {
    return piece.column == column
  })

  return readIds(
    [...bars, ...pieces].map(function readEvent({ event }) {
      return event
    }),
  )
}

afterEach(function goBackToOwnZone() {
  vi.unstubAllEnvs()
})

describe.each(CHANGES_OF_CLOCKS)(
  'in $zone when the clocks change on day $date of month $month',
  function describeZone({ zone, winterOffset, month, date }) {
    function goToZone() {
      vi.stubEnv('TZ', zone)

      // Without this the test could pass without ever leaving its own zone.
      expect(new Date(2027, 0, 15).getTimezoneOffset()).toBe(winterOffset)
    }

    it('shows the same events on the same day in month, week and day', function check() {
      goToZone()

      const events = listEventsAround(month, date)
      const changeDay = new Date(2027, month, date)
      const daysAround = [-4, -1, 0, 1, 2].map(function toDay(offset) {
        return new Date(2027, month, date + offset)
      })

      expect(readIds(listEventsOfDay(events, changeDay))).toEqual([
        'breakfast',
        'early',
        'fair',
        'holiday',
        'late',
        'lunch',
      ])

      for (const day of daysAround) {
        const week = listWeekDays(startOfWeek(day, 1))
        const weekColumn = week.findIndex(function isDay(weekDay) {
          return hasSameDate(weekDay, day)
        })
        const monthWeek = listMonthDays(day).find(function hasDay(days) {
          return days.some(function isDay(monthDay) {
            return hasSameDate(monthDay, day)
          })
        })
        const monthBars = placeBars(events, monthWeek ?? [])
        const monthColumn = (day.getDay() + 6) % 7
        const inMonth = monthBars
          .filter(function isOnDay({ firstColumn, lastColumn }) {
            return firstColumn <= monthColumn && monthColumn <= lastColumn
          })
          .map(function readEvent({ event }) {
            return event
          })

        const inDay = listIdsInHours(events, [day], 0)

        expect(readIds(inMonth)).toEqual(inDay)
        expect(listIdsInHours(events, week, weekColumn)).toEqual(inDay)
      }
    })

    it('says how many it keeps back on every day of the month', function check() {
      goToZone()

      const events = listEventsAround(month, date)
      let hiddenOnChangeDay = 0

      for (const days of listMonthDays(new Date(2027, month, date))) {
        const { bars, hiddenCounts } = limitBars(
          placeBars(events, days),
          days.length,
          LANE_LIMIT,
        )

        for (const [column, day] of days.entries()) {
          const barsOfDay = bars.filter(function isOnDay(bar) {
            return bar.firstColumn <= column && column <= bar.lastColumn
          })
          const hiddenCount = hiddenCounts[column] ?? 0
          const allCount = listEventsOfDay(events, day).length

          expect(barsOfDay.length + hiddenCount).toBe(allCount)

          if (hasSameDate(day, new Date(2027, month, date))) {
            hiddenOnChangeDay = hiddenCount
          }
        }
      }

      expect(hiddenOnChangeDay).toBe(4)
    })
  },
)

describe('a day below a bar over several days', function describeCrowdedDay() {
  function onDay(id: string, date: number, hour: number): CalendarEvent {
    const from = new Date(2027, 2, date, hour)
    const to = new Date(2027, 2, date, hour + 1)

    return { id, title: id, from, to }
  }

  function lastsDays(id: string, from: number, to: number): CalendarEvent {
    return {
      id,
      title: id,
      from: new Date(2027, 2, from),
      to: new Date(2027, 2, to),
      allDay: true,
    }
  }

  // Friday 12 has no free line left. The course in the third lane reaches into
  // Saturday, and hiding it on Friday hides it there as well.
  const events = [
    lastsDays('fair', 11, 14),
    lastsDays('guests', 11, 13),
    lastsDays('course', 12, 13),
    onDay('lunch', 12, 12),
    onDay('books', 12, 15),
  ]
  const week = listWeekDays(new Date(2027, 2, 8))
  const { bars, hiddenCounts } = limitBars(placeBars(events, week), 7, 3)

  it('counts a hidden bar on each of its days', function check() {
    expect(hiddenCounts).toEqual([0, 0, 0, 0, 3, 1, 0])
  })

  it('never writes the count over an event', function check() {
    const isLastLineUsed = bars.some(function isUnderCount(bar) {
      const isInLastLane = bar.lane == 2
      const isOnCountedDay = bar.firstColumn <= 5 && bar.lastColumn >= 4

      return isInLastLane && isOnCountedDay
    })

    expect(isLastLineUsed).toBe(false)
  })
})
