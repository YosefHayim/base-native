import { describe, expect, test } from 'vitest'

import {
  isSameCalendarDay,
  listMonthWeeks,
  pickNextRange,
  readCalendarDayFlags,
  readMonthStart,
  readOpeningMonth,
  shiftMonth,
} from './calendar-logic'

function matchesTheSameCalendarDay() {
  const isSame = isSameCalendarDay(
    new Date(2024, 2, 14, 8, 0),
    new Date(2024, 2, 14, 22, 15),
  )

  expect(isSame).toBe(true)
}

function rejectsADifferentCalendarDay() {
  const isSame = isSameCalendarDay(new Date(2024, 2, 14), new Date(2024, 2, 15))

  expect(isSame).toBe(false)
}

function describeIsSameCalendarDay() {
  test('matches the same calendar day', matchesTheSameCalendarDay)
  test('rejects a different calendar day', rejectsADifferentCalendarDay)
}

describe('isSameCalendarDay', describeIsSameCalendarDay)

function returnsAnEmptyMonthGridWhenOutsideDaysAreHidden() {
  const weeks = listMonthWeeks(new Date(2024, 2, 1), false)

  expect(weeks[0]?.[0]).toEqual({
    kind: 'empty',
    day: new Date(2024, 1, 25),
  })
  expect(weeks[0]?.[5]).toEqual({
    kind: 'day',
    day: new Date(2024, 2, 1),
    isOutside: false,
  })
  expect(weeks[5]?.[6]).toEqual({
    kind: 'empty',
    day: new Date(2024, 3, 6),
  })
}

function fillsOutsideDaysWhenTheMonthStartsMidWeek() {
  const weeks = listMonthWeeks(new Date(2024, 2, 1), true)

  expect(weeks[0]?.[0]).toEqual({
    kind: 'day',
    day: new Date(2024, 1, 25),
    isOutside: true,
  })
  expect(weeks[0]?.[5]).toEqual({
    kind: 'day',
    day: new Date(2024, 2, 1),
    isOutside: false,
  })
  expect(weeks[5]?.[6]).toEqual({
    kind: 'day',
    day: new Date(2024, 3, 6),
    isOutside: true,
  })
}

function returnsAFullGridWhenTheMonthStartsOnSunday() {
  const weeks = listMonthWeeks(new Date(2015, 1, 1), false)

  expect(weeks).toHaveLength(4)
  expect(weeks[0]?.[0]).toEqual({
    kind: 'day',
    day: new Date(2015, 1, 1),
    isOutside: false,
  })
  expect(weeks[3]?.[6]).toEqual({
    kind: 'day',
    day: new Date(2015, 1, 28),
    isOutside: false,
  })
}

function describeListMonthWeeks() {
  test(
    'returns an empty month grid when outside days are hidden',
    returnsAnEmptyMonthGridWhenOutsideDaysAreHidden,
  )
  test(
    'fills outside days when the month starts mid-week',
    fillsOutsideDaysWhenTheMonthStartsMidWeek,
  )
  test(
    'returns a full grid when the month starts on Sunday',
    returnsAFullGridWhenTheMonthStartsOnSunday,
  )
}

describe('listMonthWeeks', describeListMonthWeeks)

function startsARangeOnTheFirstPress() {
  const start = new Date(2024, 2, 10)
  const opened = pickNextRange(null, start)

  expect(opened).toEqual({ from: start, to: null })
}

function growsARangeFromOneDayToTwo() {
  const start = new Date(2024, 2, 10)
  const end = new Date(2024, 2, 12)
  const opened = pickNextRange(null, start)
  const grown = pickNextRange(opened, end)

  expect(grown).toEqual({ from: start, to: end })
}

function putsTheEarlierDayFirst() {
  const later = new Date(2024, 2, 12)
  const earlier = new Date(2024, 2, 10)
  const opened = pickNextRange(null, later)
  const grown = pickNextRange(opened, earlier)

  expect(grown).toEqual({ from: earlier, to: later })
}

function startsANewRangeOnTheThirdPress() {
  const start = new Date(2024, 2, 10)
  const end = new Date(2024, 2, 12)
  const next = new Date(2024, 2, 20)
  const opened = pickNextRange(null, start)
  const grown = pickNextRange(opened, end)
  const restarted = pickNextRange(grown, next)

  expect(restarted).toEqual({ from: next, to: null })
}

function startsARangeWhenTheStartIsMissing() {
  const day = new Date(2024, 2, 4)
  const opened = pickNextRange({ from: null, to: null }, day)

  expect(opened).toEqual({ from: day, to: null })
}

function describePickNextRange() {
  test('starts a range on the first press', startsARangeOnTheFirstPress)
  test('grows a range from one day to two', growsARangeFromOneDayToTwo)
  test('puts the earlier day first', putsTheEarlierDayFirst)

  test('starts a new range on the third press', startsANewRangeOnTheThirdPress)
  test(
    'starts a range when the start is missing',
    startsARangeWhenTheStartIsMissing,
  )
}

describe('pickNextRange', describePickNextRange)

function matchesASingleSelectedDay() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 14, 8, 0),
    mode: 'single',
    selectedDay: new Date(2024, 2, 14, 22, 15),
    selectedSpan: null,
  })

  expect(flags.isSelected).toBe(true)
  expect(flags.isRangeStart).toBe(false)
}

function leavesADifferentDayUnselected() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 15),
    mode: 'single',
    selectedDay: new Date(2024, 2, 14),
    selectedSpan: null,
  })

  expect(flags.isSelected).toBe(false)
}

function leavesADayUnselectedWhenNothingIsChosen() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 14),
    mode: 'single',
    selectedDay: null,
    selectedSpan: null,
  })

  expect(flags.isSelected).toBe(false)
}

function marksOnlyTheStartUntilTheEndIsChosen() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 10),
    mode: 'range',
    selectedDay: null,
    selectedSpan: { from: new Date(2024, 2, 10), to: null },
  })

  expect(flags.isRangeStart).toBe(true)
  expect(flags.isRangeEnd).toBe(false)
  expect(flags.isRangeMiddle).toBe(false)
}

function marksTheStartMiddleAndEnd() {
  const span = {
    from: new Date(2024, 2, 10),
    to: new Date(2024, 2, 12),
  }
  const startFlags = readCalendarDayFlags({
    day: new Date(2024, 2, 10),
    mode: 'range',
    selectedDay: null,
    selectedSpan: span,
  })
  const middleFlags = readCalendarDayFlags({
    day: new Date(2024, 2, 11),
    mode: 'range',
    selectedDay: null,
    selectedSpan: span,
  })
  const endFlags = readCalendarDayFlags({
    day: new Date(2024, 2, 12),
    mode: 'range',
    selectedDay: null,
    selectedSpan: span,
  })

  expect(startFlags.isRangeStart).toBe(true)
  expect(startFlags.isRangeMiddle).toBe(false)
  expect(middleFlags.isRangeMiddle).toBe(true)
  expect(endFlags.isRangeEnd).toBe(true)
  expect(endFlags.isRangeMiddle).toBe(false)
}

function leavesADayOutsideTheRangeUnmarked() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 13),
    mode: 'range',
    selectedDay: null,
    selectedSpan: {
      from: new Date(2024, 2, 10),
      to: new Date(2024, 2, 12),
    },
  })

  expect(flags.isRangeStart).toBe(false)
  expect(flags.isRangeEnd).toBe(false)
  expect(flags.isRangeMiddle).toBe(false)
}

function marksAReversedRangeInOrder() {
  const middleFlags = readCalendarDayFlags({
    day: new Date(2024, 2, 11),
    mode: 'range',
    selectedDay: null,
    selectedSpan: {
      from: new Date(2024, 2, 12),
      to: new Date(2024, 2, 10),
    },
  })
  const startFlags = readCalendarDayFlags({
    day: new Date(2024, 2, 10),
    mode: 'range',
    selectedDay: null,
    selectedSpan: {
      from: new Date(2024, 2, 12),
      to: new Date(2024, 2, 10),
    },
  })

  expect(middleFlags.isRangeMiddle).toBe(true)
  expect(startFlags.isRangeStart).toBe(true)
  expect(startFlags.isRangeEnd).toBe(false)
}

function leavesARangeUnmarkedWhenNothingIsChosen() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 10),
    mode: 'range',
    selectedDay: new Date(2024, 2, 10),
    selectedSpan: null,
  })

  expect(flags.isSelected).toBe(false)
  expect(flags.isRangeStart).toBe(false)
}

function leavesARangeUnmarkedWhenItHasNoStart() {
  const flags = readCalendarDayFlags({
    day: new Date(2024, 2, 10),
    mode: 'range',
    selectedDay: null,
    selectedSpan: { from: null, to: new Date(2024, 2, 12) },
  })

  expect(flags.isRangeStart).toBe(false)
  expect(flags.isRangeEnd).toBe(false)
  expect(flags.isRangeMiddle).toBe(false)
}

function describeReadCalendarDayFlags() {
  test('matches a single selected day', matchesASingleSelectedDay)
  test('leaves a different day unselected', leavesADifferentDayUnselected)
  test(
    'leaves a day unselected when nothing is chosen',
    leavesADayUnselectedWhenNothingIsChosen,
  )

  test(
    'marks only the start until the end is chosen',
    marksOnlyTheStartUntilTheEndIsChosen,
  )
  test('marks the start, the middle, and the end', marksTheStartMiddleAndEnd)
  test(
    'leaves a day outside the range unmarked',
    leavesADayOutsideTheRangeUnmarked,
  )

  test('marks a reversed range in order', marksAReversedRangeInOrder)
  test(
    'leaves a range unmarked when nothing is chosen',
    leavesARangeUnmarkedWhenNothingIsChosen,
  )
  test(
    'leaves a range unmarked when it has no start',
    leavesARangeUnmarkedWhenItHasNoStart,
  )
}

describe('readCalendarDayFlags', describeReadCalendarDayFlags)

function usesTheSelectedDay() {
  const opening = readOpeningMonth(
    new Date(2024, 5, 18),
    null,
    new Date(2024, 0, 2),
  )

  expect(opening).toEqual(new Date(2024, 5, 1))
}

function usesTheRangeStart() {
  const opening = readOpeningMonth(
    null,
    { from: new Date(2024, 8, 9), to: null },
    new Date(2024, 0, 2),
  )

  expect(opening).toEqual(new Date(2024, 8, 1))
}

function usesTodayWhenNothingIsSelected() {
  const opening = readOpeningMonth(null, null, new Date(2024, 10, 3))

  expect(opening).toEqual(new Date(2024, 10, 1))
}

function usesTodayWhenTheRangeHasNoStart() {
  const opening = readOpeningMonth(
    null,
    { from: null, to: null },
    new Date(2024, 10, 3),
  )

  expect(opening).toEqual(new Date(2024, 10, 1))
}

function describeReadOpeningMonth() {
  test('uses the selected day', usesTheSelectedDay)
  test('uses the range start', usesTheRangeStart)
  test('uses today when nothing is selected', usesTodayWhenNothingIsSelected)
  test(
    'uses today when the range has no start',
    usesTodayWhenTheRangeHasNoStart,
  )
}

describe('readOpeningMonth', describeReadOpeningMonth)

function movesToThePreviousMonth() {
  const month = shiftMonth(new Date(2024, 2, 1), 'previous')

  expect(month).toEqual(new Date(2024, 1, 1))
}

function movesToTheNextMonth() {
  const month = shiftMonth(new Date(2024, 2, 1), 'next')

  expect(month).toEqual(new Date(2024, 3, 1))
}

function describeShiftMonth() {
  test('moves to the previous month', movesToThePreviousMonth)
  test('moves to the next month', movesToTheNextMonth)
}

describe('shiftMonth', describeShiftMonth)

function returnsTheFirstOfTheMonth() {
  const monthStart = readMonthStart(new Date(2024, 2, 19))

  expect(monthStart).toEqual(new Date(2024, 2, 1))
}

function describeReadMonthStart() {
  test('returns the first of the month', returnsTheFirstOfTheMonth)
}

describe('readMonthStart', describeReadMonthStart)
