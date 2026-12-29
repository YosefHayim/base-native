import { afterEach, describe, expect, test, vi } from 'vitest'

import { readRepeatRule, writeRepeatRule } from './repeat-picker-rrule'
import {
  changeEndKind,
  hasRepeatProblem,
  listPlaces,
  listRepeatDays,
  listRepeatPeriods,
  listRepeatWeeks,
  type RepeatEnd,
  type RepeatPlace,
  type RepeatRule,
  skipsAnyTurn,
  toggleWeekday,
} from './repeat-picker-rules'
import {
  englishRepeatPickerWords,
  writeRepeatSentence,
} from './repeat-picker-words'
import { readDayKey } from './week-strip-days'
import type { WeekDay } from './weekly-hours-rules'

const never: RepeatEnd = { kind: 'never' }

const MONDAY = new Date(2027, 0, 4)
const LAST_OF_JANUARY = new Date(2027, 0, 31)
const LEAP_DAY = new Date(2028, 1, 29)

const englishWords = {
  ...englishRepeatPickerWords,
}

function everyWeeks(
  interval: number,
  weekdays: readonly WeekDay[],
  ends = never,
): RepeatRule {
  return { unit: 'week', interval, weekdays, weekStartsOn: 'monday', ends }
}

function everyMonths(
  interval: number,
  on: RepeatPlace,
  ends = never,
): RepeatRule {
  return { unit: 'month', interval, on, ends }
}

function everyYears(interval: number, on: RepeatPlace): RepeatRule {
  return { unit: 'year', interval, on, ends: never }
}

function listKeys(rule: RepeatRule, startDate: Date, mostDays = 4) {
  return listRepeatDays(rule, startDate, mostDays).map(readDayKey)
}

afterEach(function goBackToOwnZone() {
  vi.unstubAllEnvs()
})

describe('the days of a rule', function describeDays() {
  test('every second week keeps both of its days', function repeatsWeeks() {
    const rule = everyWeeks(2, ['monday', 'thursday'])

    expect(listKeys(rule, MONDAY)).toEqual([
      '2027-01-04',
      '2027-01-07',
      '2027-01-18',
      '2027-01-21',
    ])
  })

  test('the first day may be later than the start, and never before it', function startsLater() {
    const wednesday = new Date(2027, 0, 6)
    const rule = everyWeeks(1, ['monday', 'friday'])

    expect(listKeys(rule, wednesday, 2)).toEqual(['2027-01-08', '2027-01-11'])
  })

  test('the week start decides which week a Sunday is in', function followsWeekStart() {
    const days: readonly WeekDay[] = ['sunday', 'monday']
    const fromMonday = everyWeeks(2, days)
    const fromSunday: RepeatRule = {
      unit: 'week',
      interval: 2,
      weekdays: days,
      weekStartsOn: 'sunday',
      ends: never,
    }

    expect(listKeys(fromMonday, MONDAY, 3)).toEqual([
      '2027-01-04',
      '2027-01-10',
      '2027-01-18',
    ])
    expect(listKeys(fromSunday, MONDAY, 3)).toEqual([
      '2027-01-04',
      '2027-01-17',
      '2027-01-18',
    ])
  })

  test('day 31 skips short months, and the last day never does', function knowsShortMonths() {
    expect(listKeys(everyMonths(1, 'date'), LAST_OF_JANUARY)).toEqual([
      '2027-01-31',
      '2027-03-31',
      '2027-05-31',
      '2027-07-31',
    ])
    expect(listKeys(everyMonths(1, 'last-day'), LAST_OF_JANUARY)).toEqual([
      '2027-01-31',
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
    ])
  })

  test('the second and the last Friday are found in every month', function findsWeekdays() {
    const secondFriday = new Date(2027, 0, 8)
    const lastFriday = new Date(2027, 0, 29)

    expect(listKeys(everyMonths(1, 'weekday'), secondFriday, 3)).toEqual([
      '2027-01-08',
      '2027-02-12',
      '2027-03-12',
    ])
    expect(listKeys(everyMonths(1, 'last-weekday'), lastFriday, 3)).toEqual([
      '2027-01-29',
      '2027-02-26',
      '2027-03-26',
    ])
    expect(listKeys(everyMonths(1, 'weekday'), lastFriday, 3)).toEqual([
      '2027-01-29',
      '2027-04-30',
      '2027-07-30',
    ])
  })

  test('February 29 waits for a leap year, also around 2100', function waitsForLeapYears() {
    const lateLeapDay = new Date(2092, 1, 29)

    expect(listKeys(everyYears(1, 'date'), LEAP_DAY, 2)).toEqual([
      '2028-02-29',
      '2032-02-29',
    ])
    expect(listKeys(everyYears(1, 'date'), lateLeapDay, 3)).toEqual([
      '2092-02-29',
      '2096-02-29',
      '2104-02-29',
    ])
    expect(listKeys(everyYears(1, 'last-day'), LEAP_DAY, 2)).toEqual([
      '2028-02-29',
      '2029-02-28',
    ])
  })

  test('no day is lost or doubled when the clock changes', function crossesClockChanges() {
    // Counted in hours, late events would skip March 14, a day of 23 hours.
    vi.stubEnv('TZ', 'America/New_York')

    const start = new Date(2027, 0, 1, 23, 30)
    const everyDay: RepeatRule = { unit: 'day', interval: 1, ends: never }
    const keys = listKeys(everyDay, start, 365)

    expect(new Set(keys).size).toBe(365)
    expect(keys.at(-1)).toBe('2027-12-31')
  })

  test('the last day still counts, and so does the first time', function endsOnTime() {
    const untilThursday: RepeatEnd = {
      kind: 'day',
      day: new Date(2027, 0, 21, 0, 0),
    }
    const days: readonly WeekDay[] = ['monday', 'thursday']

    expect(listKeys(everyWeeks(2, days, untilThursday), MONDAY, 9)).toEqual([
      '2027-01-04',
      '2027-01-07',
      '2027-01-18',
      '2027-01-21',
    ])
    expect(
      listKeys(everyWeeks(1, days, { kind: 'count', count: 2 }), MONDAY, 9),
    ).toEqual(['2027-01-04', '2027-01-07'])
  })

  test('an interval that cannot be stands for 1', function survivesBadInterval() {
    const rule: RepeatRule = { unit: 'day', interval: 0, ends: never }

    expect(listKeys(rule, MONDAY, 2)).toEqual(['2027-01-04', '2027-01-05'])
  })
})

describe('rules that cannot be saved', function describeProblems() {
  test('an end before the first time is a problem', function refusesEarlyEnd() {
    const wednesday: RepeatEnd = { kind: 'day', day: new Date(2027, 0, 6) }
    const sameDay: RepeatEnd = { kind: 'day', day: MONDAY }

    expect(hasRepeatProblem(everyWeeks(1, ['friday'], wednesday), MONDAY)).toBe(
      true,
    )
    expect(hasRepeatProblem(everyWeeks(1, ['monday'], sameDay), MONDAY)).toBe(
      false,
    )
  })

  test('a week without a day is a problem, and does not run forever', function refusesEmptyWeek() {
    expect(hasRepeatProblem(everyWeeks(1, []), MONDAY)).toBe(true)
  })
})

describe('changing a rule', function describeChanges() {
  test('another kind of end keeps the end where it was', function keepsEnd() {
    const days: readonly WeekDay[] = ['monday', 'thursday']
    const fiveTimes = everyWeeks(1, days, { kind: 'count', count: 5 })
    const asDay = changeEndKind(fiveTimes, MONDAY, 'day')

    expect(asDay).toEqual({ kind: 'day', day: new Date(2027, 0, 18) })
    expect(changeEndKind(everyWeeks(1, days, asDay), MONDAY, 'count')).toEqual({
      kind: 'count',
      count: 5,
    })
  })

  test('an end starts at ten times', function startsAtTen() {
    const everyDay: RepeatRule = { unit: 'day', interval: 1, ends: never }

    expect(changeEndKind(everyDay, MONDAY, 'day')).toEqual({
      kind: 'day',
      day: new Date(2027, 0, 13),
    })
    expect(changeEndKind(everyDay, MONDAY, 'count')).toEqual({
      kind: 'count',
      count: 10,
    })
  })

  test('only what the first day can mean is offered', function offersPlaces() {
    const secondFriday = new Date(2027, 0, 8)
    const fourthAndLast = new Date(2027, 1, 26)

    expect(listPlaces(secondFriday, 'date')).toEqual(['date', 'weekday'])
    expect(listPlaces(fourthAndLast, 'date')).toEqual([
      'date',
      'weekday',
      'last-weekday',
    ])
    expect(listPlaces(LAST_OF_JANUARY, 'date')).toEqual([
      'date',
      'last-day',
      'last-weekday',
    ])
    expect(listPlaces(secondFriday, 'last-day')).toContain('last-day')
  })

  test('the days stay in the order of the week', function sortsDays() {
    expect(toggleWeekday(['thursday'], 'monday')).toEqual([
      'monday',
      'thursday',
    ])
    expect(toggleWeekday(['monday', 'thursday'], 'monday')).toEqual([
      'thursday',
    ])
  })
})

describe('the picture', function describePicture() {
  test('days before the start and after the end are outside', function marksOutside() {
    const twice = everyWeeks(1, ['wednesday'], { kind: 'count', count: 2 })
    const wednesday = new Date(2027, 0, 6)
    const weeks = listRepeatWeeks(
      { rule: twice, startDate: wednesday },
      'monday',
      3,
    )

    const states = weeks.map(function readStates({ days }) {
      return days.map(function readState({ state }) {
        return state
      })
    })

    expect(states).toEqual([
      ['outside', 'outside', 'repeats', 'free', 'free', 'free', 'free'],
      ['free', 'free', 'repeats', ...Array(4).fill('outside')],
      Array(7).fill('outside'),
    ])
  })

  test('a day that is missed only after the picture is told too', function tellsLateSkips() {
    const untilNextYear: RepeatEnd = { kind: 'day', day: new Date(2028, 0, 31) }

    expect(skipsAnyTurn(everyYears(6, 'date'), LEAP_DAY)).toBe(true)
    expect(skipsAnyTurn(everyYears(4, 'date'), LEAP_DAY)).toBe(false)
    expect(skipsAnyTurn(everyMonths(13, 'date'), LAST_OF_JANUARY)).toBe(true)
    expect(
      skipsAnyTurn(everyMonths(12, 'date', untilNextYear), LAST_OF_JANUARY),
    ).toBe(false)
    expect(skipsAnyTurn(everyMonths(1, 'last-day'), LAST_OF_JANUARY)).toBe(
      false,
    )
  })

  test('a month without the day is skipped, one between two turns is free', function marksSkipped() {
    const start = { startDate: LAST_OF_JANUARY }

    function listStates(rule: RepeatRule) {
      return listRepeatPeriods({ rule, ...start }, 4).map(function readState({
        state,
      }) {
        return state
      })
    }

    expect(listStates(everyMonths(1, 'date'))).toEqual([
      'repeats',
      'skipped',
      'repeats',
      'skipped',
    ])
    expect(listStates(everyMonths(2, 'date'))).toEqual([
      'repeats',
      'free',
      'repeats',
      'free',
    ])
  })
})

describe('the text for calendars', function describeRuleText() {
  const until: RepeatEnd = { kind: 'day', day: new Date(2027, 4, 3) }

  test('a rule is written as RFC 5545 wants it', function writesRules() {
    const lastFriday = new Date(2027, 0, 29)

    expect(
      writeRepeatRule(everyWeeks(2, ['monday', 'thursday'], until), MONDAY),
    ).toBe('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,TH;WKST=MO;UNTIL=20270503')
    expect(writeRepeatRule(everyMonths(1, 'last-weekday'), lastFriday)).toBe(
      'FREQ=MONTHLY;BYDAY=-1FR',
    )
    expect(writeRepeatRule(everyYears(1, 'date'), LEAP_DAY)).toBe(
      'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=29',
    )
  })

  test('an event with a time ends at the last second of that day', function writesMoment() {
    const ruleText = writeRepeatRule(everyWeeks(1, ['monday'], until), MONDAY, {
      hasTime: true,
    })
    const [, endText = ''] = ruleText.split('UNTIL=')

    expect(endText).toMatch(/^\d{8}T\d{6}Z$/)
    expect(readRepeatRule(ruleText, MONDAY)?.ends).toEqual(until)
  })

  test('an end earlier than the event leaves that day out', function endsBeforeTheEvent() {
    const halfPastNine = new Date(2027, 0, 4, 9, 30)
    const atMidnight = readRepeatRule(
      'FREQ=DAILY;UNTIL=20270110T000000',
      halfPastNine,
    )
    const atHalfPastNine = readRepeatRule(
      'FREQ=DAILY;UNTIL=20270110T093000',
      halfPastNine,
    )

    expect(atMidnight?.ends).toEqual({ kind: 'day', day: new Date(2027, 0, 9) })
    expect(atHalfPastNine?.ends).toEqual({
      kind: 'day',
      day: new Date(2027, 0, 10),
    })
  })

  test('every rule comes back as it was', function readsItsOwnRules() {
    const everyRule: readonly [RepeatRule, Date][] = [
      [{ unit: 'day', interval: 3, ends: until }, MONDAY],
      [everyWeeks(2, ['sunday', 'monday']), MONDAY],
      [everyMonths(1, 'date', { kind: 'count', count: 12 }), LAST_OF_JANUARY],
      [everyMonths(1, 'last-day'), LAST_OF_JANUARY],
      [everyMonths(3, 'weekday'), MONDAY],
      [everyYears(1, 'last-weekday'), LAST_OF_JANUARY],
      [everyYears(4, 'date'), LEAP_DAY],
    ]

    for (const [rule, startDate] of everyRule) {
      const ruleText = writeRepeatRule(rule, startDate)

      expect(readRepeatRule(ruleText, startDate)).toEqual(rule)
    }
  })

  test('rules of other calendars are understood', function readsOtherCalendars() {
    const lastFriday = new Date(2027, 0, 29)

    expect(readRepeatRule('RRULE:FREQ=WEEKLY', MONDAY)).toEqual(
      everyWeeks(1, ['monday']),
    )
    expect(
      readRepeatRule('FREQ=MONTHLY;BYDAY=FR;BYSETPOS=-1', lastFriday),
    ).toEqual(everyMonths(1, 'last-weekday'))
    expect(readRepeatRule('freq=yearly;', MONDAY)).toEqual(
      everyYears(1, 'date'),
    )
  })

  test.each([
    '',
    'FREQ=HOURLY',
    'FREQ=DAILY;INTERVAL=0',
    'FREQ=DAILY;BYHOUR=9',
    'FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR',
    'FREQ=DAILY;COUNT=3;UNTIL=20270503',
    'FREQ=DAILY;UNTIL=20270230',
    'FREQ=DAILY;UNTIL=2027-05-03',
    'FREQ=DAILY;UNTIL=20270503T2059Z',
    'FREQ=DAILY;UNTIL=20270503T999999Z',
    'FREQ=DAILY;COUNT=ten',
    'FREQ=WEEKLY;BYDAY=2MO',
    'FREQ=WEEKLY;BYMONTH=6',
    'FREQ=WEEKLY;INTERVAL=2;WKST=TU',
    'FREQ=MONTHLY;BYMONTHDAY=5,20',
    'FREQ=MONTHLY;BYDAY=2TU',
    'FREQ=YEARLY;BYDAY=20MO',
    'FREQ=YEARLY;BYMONTH=6',
  ])('%s is not changed into another rule', function refuses(ruleText) {
    expect(readRepeatRule(ruleText, MONDAY)).toBeNull()
  })
})

describe('the sentence', function describeSentence() {
  function write(rule: RepeatRule | null, startDate: Date) {
    return writeRepeatSentence({
      rule,
      startDate,
      locale: 'en-US',
      words: englishWords,
    })
  }

  test('it says the whole rule', function saysEverything() {
    const until: RepeatEnd = { kind: 'day', day: new Date(2027, 4, 3) }
    const weekendsLast: readonly WeekDay[] = ['sunday', 'monday', 'saturday']

    expect(write(null, MONDAY)).toBe('Does not repeat')
    expect(write(everyWeeks(2, ['monday', 'thursday'], until), MONDAY)).toBe(
      'Every 2 weeks on Monday and Thursday, until May 3, 2027',
    )
    expect(write(everyWeeks(1, weekendsLast), MONDAY)).toBe(
      'Every week on Mon, Sat and Sun',
    )
    expect(write(everyMonths(1, 'date'), LAST_OF_JANUARY)).toBe(
      'Every month on day 31',
    )
    expect(
      write(everyMonths(1, 'weekday', { kind: 'count', count: 3 }), MONDAY),
    ).toBe('Every month on the first Monday, 3 times')
    expect(write(everyYears(1, 'last-day'), LEAP_DAY)).toBe(
      'Every year on the last day of February',
    )
    expect(write(everyYears(1, 'date'), LEAP_DAY)).toBe(
      'Every year on February 29',
    )
  })

  test('all seven days are simply every day', function saysEveryDay() {
    const wholeWeek = [
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ] as const

    expect(write(everyWeeks(1, wholeWeek), MONDAY)).toBe('Every day')
  })
})
