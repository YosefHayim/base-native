import { describe, expect, test } from 'vitest'

import {
  type CalendarPage,
  canTurnPage,
  isPeriodAllowed,
  keepInsideLimits,
  listPageDates,
  movePeriod,
  pickTabStop,
  readArrowKeyStep,
  readFirstYearOnPage,
  readPageMovement,
  turnPage,
} from './calendar-periods'

const may = new Date(2027, 4, 1)
const mayDays: CalendarPage = { view: 'days', month: may }
const monthsOf2027: CalendarPage = { view: 'months', month: may }
const yearsAround2027: CalendarPage = { view: 'years', month: may }

const bookingDays = {
  minDate: new Date(2027, 4, 10, 15, 30),
  maxDate: new Date(2027, 8, 20),
}

describe('pages', function describePages() {
  test('years stand twelve at a time, from 2020 to 2031', function twelve() {
    const years = listPageDates(yearsAround2027).map(function readYear(date) {
      return date.getFullYear()
    })

    expect(years).toHaveLength(12)
    expect(years[0]).toBe(2020)
    expect(years[11]).toBe(2031)
    expect(readFirstYearOnPage(2019)).toBe(2008)
    expect(readFirstYearOnPage(2032)).toBe(2032)
  })

  test('arrows move a month, a year or twelve years', function arrows() {
    expect(turnPage(mayDays, 1).month).toEqual(new Date(2027, 5, 1))
    expect(turnPage(monthsOf2027, -1).month).toEqual(new Date(2026, 4, 1))
    expect(turnPage(yearsAround2027, 1).month).toEqual(new Date(2039, 4, 1))
  })

  test('the movement follows where the next page lies', function movement() {
    expect(readPageMovement(mayDays, monthsOf2027)).toBe('out')
    expect(readPageMovement(monthsOf2027, yearsAround2027)).toBe('out')
    expect(readPageMovement(yearsAround2027, mayDays)).toBe('in')
    expect(readPageMovement(mayDays, turnPage(mayDays, 1))).toBe('next')
    expect(readPageMovement(mayDays, turnPage(mayDays, -1))).toBe('previous')
  })
})

describe('limits', function describeLimits() {
  test('the first and last allowed day can be chosen', function edges() {
    const firstDay = new Date(2027, 4, 10)
    const lastDay = new Date(2027, 8, 20, 23, 59)

    expect(isPeriodAllowed('days', firstDay, bookingDays)).toBe(true)
    expect(isPeriodAllowed('days', lastDay, bookingDays)).toBe(true)
    expect(isPeriodAllowed('days', new Date(2027, 4, 9), bookingDays)).toBe(
      false,
    )
    expect(isPeriodAllowed('days', new Date(2027, 8, 21), bookingDays)).toBe(
      false,
    )
  })

  test('a month with one allowed day can be chosen', function months() {
    expect(isPeriodAllowed('months', may, bookingDays)).toBe(true)
    expect(isPeriodAllowed('months', new Date(2027, 3, 1), bookingDays)).toBe(
      false,
    )
    expect(isPeriodAllowed('years', new Date(2027, 0, 1), bookingDays)).toBe(
      true,
    )
    expect(isPeriodAllowed('years', new Date(2028, 0, 1), bookingDays)).toBe(
      false,
    )
  })

  test('an arrow stops where no allowed day follows', function arrowStops() {
    const limits = bookingDays

    expect(canTurnPage({ page: mayDays, step: -1, limits })).toBe(false)
    expect(canTurnPage({ page: mayDays, step: 1, limits })).toBe(true)
    expect(canTurnPage({ page: monthsOf2027, step: 1, limits })).toBe(false)
  })

  test('a page outside the limits still leads back to them', function back() {
    const page: CalendarPage = { view: 'days', month: new Date(2029, 0, 1) }

    expect(canTurnPage({ page, step: -1, limits: bookingDays })).toBe(true)
    expect(canTurnPage({ page, step: 1, limits: bookingDays })).toBe(false)
  })

  test('a day outside the limits moves to the nearest one', function nearest() {
    const { minDate, maxDate } = bookingDays

    expect(keepInsideLimits(new Date(2026, 0, 1), bookingDays)).toBe(minDate)
    expect(keepInsideLimits(new Date(2030, 0, 1), bookingDays)).toBe(maxDate)
    expect(keepInsideLimits(new Date(2030, 0, 1), {})).toEqual(
      new Date(2030, 0, 1),
    )
  })
})

describe('arrow keys', function describeArrowKeys() {
  test('up and down go a week, or a row of three', function rows() {
    const down = { key: 'ArrowDown', isRightToLeft: false }

    expect(readArrowKeyStep({ ...down, view: 'days' })).toBe(7)
    expect(readArrowKeyStep({ ...down, view: 'months' })).toBe(3)
    expect(readArrowKeyStep({ ...down, view: 'years' })).toBe(3)
  })

  test('left goes on when the page reads from right to left', function turned() {
    const left = { key: 'ArrowLeft', view: 'days' as const }

    expect(readArrowKeyStep({ ...left, isRightToLeft: false })).toBe(-1)
    expect(readArrowKeyStep({ ...left, isRightToLeft: true })).toBe(1)
  })

  test('a step crosses into the next month or year', function cross() {
    expect(movePeriod('days', new Date(2027, 4, 28), 7)).toEqual(
      new Date(2027, 5, 4),
    )
    expect(movePeriod('months', new Date(2027, 10, 1), 3)).toEqual(
      new Date(2028, 1, 1),
    )
  })

  test('Tab stops on the marked day, else on the first allowed', function tab() {
    const chosenDay = new Date(2027, 4, 12)

    const marked = pickTabStop({
      page: mayDays,
      candidates: [null, chosenDay],
      limits: {},
    })

    const firstAllowed = pickTabStop({
      page: mayDays,
      candidates: [new Date(2027, 6, 1)],
      limits: bookingDays,
    })

    expect(marked).toEqual(chosenDay)
    expect(firstAllowed).toEqual(new Date(2027, 4, 10))
  })
})
