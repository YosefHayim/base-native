import { describe, expect, it } from 'vitest'
import { createLanguage } from '../design/language'
import {
  cutIntoPieces,
  limitBars,
  placeBars,
  placePieces,
} from './event-calendar-places'
import { type CalendarEvent, moveEvent } from './event-calendar-times'
import { pickWeekStart, readCountryWeekStart } from './event-calendar-week'
import { listWeekDays } from './week-strip-days'

// Monday, March 8, 2027
const monday = new Date(2027, 2, 8)
const week = listWeekDays(monday)

function at(date: number, hour: number, minute = 0) {
  return new Date(2027, 2, date, hour, minute)
}

function makeEvent(id: string, from: Date, to: Date): CalendarEvent {
  return { id, title: id, from, to }
}

function makeDays(id: string, from: number, to: number): CalendarEvent {
  return { ...makeEvent(id, at(from, 0), at(to, 0)), allDay: true }
}

describe('events in a week', function describeWeek() {
  it('stands events that overlap side by side', function check() {
    const pieces = cutIntoPieces(
      [
        makeEvent('glazing', at(9, 9), at(9, 11)),
        makeEvent('call', at(9, 10), at(9, 10, 30)),
        makeEvent('lunch', at(9, 12), at(9, 13)),
      ],
      week,
    )
    const places = placePieces(pieces, 15).map(function describePlace(piece) {
      return [piece.event.id, piece.start, piece.share]
    })

    expect(places).toEqual([
      ['glazing', 0, 0.5],
      ['call', 0.5, 0.5],
      ['lunch', 0, 1],
    ])
  })

  it('does not squeeze events of different days', function check() {
    const pieces = cutIntoPieces(
      [
        makeEvent('monday', at(8, 9), at(8, 11)),
        makeEvent('tuesday', at(9, 9), at(9, 11)),
      ],
      week,
    )
    const shares = placePieces(pieces, 15).map(function readShare(piece) {
      return piece.share
    })

    expect(shares).toEqual([1, 1])
  })

  it('shows an event over midnight in both days', function check() {
    const pieces = cutIntoPieces(
      [makeEvent('firing', at(9, 22), at(10, 2, 30))],
      week,
    )

    expect(pieces).toMatchObject([
      { column: 1, from: 1320, to: 1440, isStart: true, isEnd: false },
      { column: 2, from: 0, to: 150, isStart: false, isEnd: true },
    ])
  })

  it('keeps an event that ends at midnight out of the next day', function check() {
    const party = makeEvent('party', at(9, 20), at(10, 0))

    expect(cutIntoPieces([party], week)).toHaveLength(1)
  })

  it('shows the end of an event that began before the week', function check() {
    const pieces = cutIntoPieces(
      [makeEvent('train', at(7, 23), at(8, 6))],
      week,
    )

    expect(pieces).toMatchObject([{ column: 0, from: 0, to: 360 }])
  })

  it('puts events of a day or longer in the all-day row', function check() {
    const fair = makeEvent('fair', at(9, 10), at(11, 18))

    expect(cutIntoPieces([fair], week)).toEqual([])
    expect(placeBars([fair], week)).toMatchObject([
      { firstColumn: 1, lastColumn: 3 },
    ])
  })
})

describe('bars over several days', function describeBars() {
  it('cuts a bar at both ends of the week and says so', function check() {
    expect(placeBars([makeDays('holiday', 5, 20)], week)).toMatchObject([
      { firstColumn: 0, lastColumn: 6, startsBefore: true, endsAfter: true },
    ])
  })

  it('uses a lane again after a bar has ended', function check() {
    const bars = placeBars(
      [makeDays('c', 11, 12), makeDays('b', 9, 11), makeDays('a', 8, 10)],
      week,
    )
    const lanes = bars.map(function readLane(bar) {
      return [bar.event.id, bar.lane]
    })

    expect(lanes).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 0],
    ])
  })

  it('shows an evening over midnight only on the day it began', function check() {
    const bars = placeBars([makeEvent('concert', at(9, 21), at(10, 1))], week)

    expect(bars).toMatchObject([{ firstColumn: 1, lastColumn: 1 }])
  })
})

describe('a month day with many events', function describeMore() {
  const fullDay = ['one', 'two', 'three', 'four', 'five'].map(
    function toEvent(id, place) {
      return makeEvent(id, at(9, 8 + place), at(9, 9 + place))
    },
  )

  it('gives the last line to the ones it keeps back', function check() {
    const bars = placeBars(fullDay, week)
    const shown = limitBars(bars, 7, 3)

    expect(shown.bars).toHaveLength(2)
    expect(shown.hiddenCounts).toEqual([0, 3, 0, 0, 0, 0, 0])
  })

  it('keeps nothing back when all of them fit', function check() {
    const bars = placeBars(fullDay.slice(0, 3), week)
    const shown = limitBars(bars, 7, 3)

    expect(shown.bars).toHaveLength(3)
    expect(shown.hiddenCounts).toEqual([0, 0, 0, 0, 0, 0, 0])
  })
})

describe('moving an event', function describeMoving() {
  const course = makeEvent('course', at(9, 10), at(9, 11, 30))

  it('goes to the nearest step and keeps its length', function check() {
    const moved = moveEvent(
      course,
      { grip: 'all', dayCount: 2, minutes: 50 },
      15,
    )

    expect(moved.from).toEqual(at(11, 10, 45))
    expect(moved.to).toEqual(at(11, 12, 15))
  })

  it('keeps an odd time when only the day changes', function check() {
    const train = makeEvent('train', at(9, 9, 7), at(9, 9, 52))
    const moved = moveEvent(train, { grip: 'all', dayCount: 1, minutes: 0 }, 15)

    expect(moved.from).toEqual(at(10, 9, 7))
  })

  it('does not slip into another day from above or below', function check() {
    const earliest = { grip: 'all' as const, dayCount: 0, minutes: -900 }
    const latest = { grip: 'all' as const, dayCount: 0, minutes: 2000 }

    expect(moveEvent(course, earliest, 15).from).toEqual(at(9, 0))
    expect(moveEvent(course, latest, 15).from).toEqual(at(9, 23, 45))
  })

  it('moves an event over midnight on into its second day', function check() {
    const firing = makeEvent('firing', at(9, 23), at(10, 1))
    const moved = moveEvent(
      firing,
      { grip: 'all', dayCount: 0, minutes: 120 },
      15,
    )

    expect(moved.from).toEqual(at(10, 1))
    expect(moved.to).toEqual(at(10, 3))
  })

  it('keeps its hours over the night the clocks change', function check() {
    const saturday = makeEvent('market', at(27, 9), at(27, 12))
    const moved = moveEvent(
      saturday,
      { grip: 'all', dayCount: 1, minutes: 0 },
      15,
    )

    expect(moved.from).toEqual(at(28, 9))
    expect(moved.to).toEqual(at(28, 12))
  })

  it('stays one step long at least, and under a day', function check() {
    const shortest = { grip: 'end' as const, dayCount: 0, minutes: -600 }
    const longest = { grip: 'end' as const, dayCount: 3, minutes: 0 }

    expect(moveEvent(course, shortest, 15).to).toEqual(at(9, 10, 15))
    expect(moveEvent(course, longest, 15).to).toEqual(at(10, 9, 45))
  })

  it('makes a whole-day event longer by days, never backwards', function check() {
    const fair = makeDays('fair', 9, 11)
    const longer = { grip: 'end' as const, dayCount: 2, minutes: 40 }
    const backwards = { grip: 'end' as const, dayCount: -9, minutes: 0 }

    expect(moveEvent(fair, longer, 15).to).toEqual(at(13, 0))
    expect(moveEvent(fair, backwards, 15).to).toEqual(at(9, 0))
  })
})

describe('the first day of the week', function describeWeekStart() {
  it('follows the country', function check() {
    expect(readCountryWeekStart('en-US')).toBe('sunday')
    expect(readCountryWeekStart('he-IL')).toBe('sunday')
    expect(readCountryWeekStart('en-GB')).toBe('monday')
    expect(readCountryWeekStart('ar-EG')).toBe('saturday')
    expect(readCountryWeekStart('zh-Hant-TW')).toBe('sunday')
    expect(readCountryWeekStart('de')).toBeNull()
  })

  it('is what the app chose, before the country', function check() {
    const german = createLanguage({ locale: 'de-DE' })
    const chosen = createLanguage({ locale: 'de-DE', weekStartsOn: 'sunday' })

    expect(pickWeekStart(german, undefined)).toBe('monday')
    expect(pickWeekStart(chosen, undefined)).toBe('sunday')
    expect(pickWeekStart(german, 'saturday')).toBe('saturday')
  })
})
