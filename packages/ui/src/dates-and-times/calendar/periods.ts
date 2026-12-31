// What the calendar shows: the days of a month, the months of a year, or
// twelve years.
import { DAYS_IN_WEEK, MONTHS_IN_YEAR } from '../time-units'

export type CalendarView = 'days' | 'months' | 'years'

export interface CalendarPage {
  view: CalendarView
  month: Date
}

export interface CalendarLimits {
  minDate?: Date | undefined
  maxDate?: Date | undefined
}

export type PageMovement = 'out' | 'in' | 'next' | 'previous'

interface Period {
  firstDay: Date
  lastDay: Date
}

interface PageTurn {
  page: CalendarPage
  step: PageStep
  limits: CalendarLimits
}

interface ArrowKeyPress {
  key: string
  view: CalendarView
  isRightToLeft: boolean
}

interface TabStopChoice {
  page: CalendarPage
  candidates: readonly (Date | null)[]
  limits: CalendarLimits
}

// 1 goes forward, -1 goes back.
export type PageStep = 1 | -1

export const YEARS_ON_PAGE = 12
export const CHOICES_IN_ROW = 3

const FIRST_PAGE_YEAR = 2020
const VIEWS_FROM_NEAR_TO_FAR: readonly CalendarView[] = [
  'days',
  'months',
  'years',
]

export function readDayStamp(day: Date): number {
  const daysPerMonth = 31
  const monthStamp = day.getFullYear() * MONTHS_IN_YEAR + day.getMonth()

  return monthStamp * daysPerMonth + day.getDate()
}

export function readFirstYearOnPage(year: number): number {
  const pageCount = Math.floor((year - FIRST_PAGE_YEAR) / YEARS_ON_PAGE)

  return FIRST_PAGE_YEAR + pageCount * YEARS_ON_PAGE
}

// The dates one page can offer: its days, its twelve months or twelve years.
export function listPageDates({ view, month }: CalendarPage): readonly Date[] {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const dates: Date[] = []

  if (view == 'days') {
    const dayCount = new Date(year, monthIndex + 1, 0).getDate()

    while (dates.length < dayCount) {
      dates.push(new Date(year, monthIndex, dates.length + 1))
    }

    return dates
  }

  if (view == 'months') {
    while (dates.length < MONTHS_IN_YEAR) {
      dates.push(new Date(year, dates.length, 1))
    }

    return dates
  }

  const firstYear = readFirstYearOnPage(year)

  while (dates.length < YEARS_ON_PAGE) {
    dates.push(new Date(firstYear + dates.length, monthIndex, 1))
  }

  return dates
}

// Every date of the same day, month or year has the same key.
export function writePeriodKey(view: CalendarView, date: Date): string {
  const year = date.getFullYear()
  const monthIndex = date.getMonth()

  switch (view) {
    case 'days':
      return `${year}-${monthIndex}-${date.getDate()}`

    case 'months':
      return `${year}-${monthIndex}`

    case 'years':
      return `${year}`
  }
}

export function isPeriodSame(
  view: CalendarView,
  left: Date,
  right: Date,
): boolean {
  return writePeriodKey(view, left) == writePeriodKey(view, right)
}

// Two dates on the same page have the same key.
export function writePageKey({ view, month }: CalendarPage): string {
  const year = month.getFullYear()

  switch (view) {
    case 'days':
      return `days ${year}-${month.getMonth()}`

    case 'months':
      return `months ${year}`

    case 'years':
      return `years ${readFirstYearOnPage(year)}`
  }
}

export function readPageMovement(
  shownPage: CalendarPage,
  nextPage: CalendarPage,
): PageMovement {
  const shownDistance = VIEWS_FROM_NEAR_TO_FAR.indexOf(shownPage.view)
  const nextDistance = VIEWS_FROM_NEAR_TO_FAR.indexOf(nextPage.view)

  if (nextDistance > shownDistance) {
    return 'out'
  }

  if (nextDistance < shownDistance) {
    return 'in'
  }

  if (nextPage.month < shownPage.month) {
    return 'previous'
  }

  return 'next'
}

// One month, one year or twelve years on, always from the first of a month.
export function turnPage(page: CalendarPage, step: PageStep): CalendarPage {
  const year = page.month.getFullYear()
  const monthIndex = page.month.getMonth()

  switch (page.view) {
    case 'days':
      return { view: 'days', month: new Date(year, monthIndex + step, 1) }

    case 'months':
      return { view: 'months', month: new Date(year + step, monthIndex, 1) }

    case 'years': {
      const nextYear = year + step * YEARS_ON_PAGE

      return { view: 'years', month: new Date(nextYear, monthIndex, 1) }
    }
  }
}

// Only looks the way the arrow goes, so nobody is locked out on a page that
// lies outside the allowed days.
export function canTurnPage({ page, step, limits }: PageTurn): boolean {
  const nextPage = turnPage(page, step)
  const nextDates = listPageDates(nextPage)

  if (step == 1) {
    return nextDates.some(function startsInTime(date) {
      return isBeforeEnd(readPeriod(page.view, date).firstDay, limits)
    })
  }

  return nextDates.some(function endsInTime(date) {
    return isAfterStart(readPeriod(page.view, date).lastDay, limits)
  })
}

export function isPeriodAllowed(
  view: CalendarView,
  date: Date,
  limits: CalendarLimits,
): boolean {
  const { firstDay, lastDay } = readPeriod(view, date)

  return isAfterStart(lastDay, limits) && isBeforeEnd(firstDay, limits)
}

export function keepInsideLimits(day: Date, limits: CalendarLimits): Date {
  const { minDate, maxDate } = limits

  if (minDate != null && isAfterStart(day, limits) == false) {
    return minDate
  }

  if (maxDate != null && isBeforeEnd(day, limits) == false) {
    return maxDate
  }

  return day
}

// How many days, months or years an arrow key goes on, or 0 for other keys.
export function readArrowKeyStep({
  key,
  view,
  isRightToLeft,
}: ArrowKeyPress): number {
  let rowLength = CHOICES_IN_ROW
  let stepToTheRight = 1

  if (view == 'days') {
    rowLength = DAYS_IN_WEEK
  }

  if (isRightToLeft) {
    stepToTheRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return stepToTheRight

    case 'ArrowLeft':
      return -stepToTheRight

    case 'ArrowDown':
      return rowLength

    case 'ArrowUp':
      return -rowLength

    default:
      return 0
  }
}

export function movePeriod(view: CalendarView, date: Date, step: number): Date {
  const year = date.getFullYear()
  const monthIndex = date.getMonth()

  switch (view) {
    case 'days':
      return new Date(year, monthIndex, date.getDate() + step)

    case 'months':
      return new Date(year, monthIndex + step, 1)

    case 'years':
      return new Date(year + step, monthIndex, 1)
  }
}

// The Tab key stops once in the grid: on the first candidate this page shows,
// or on its first allowed date.
export function pickTabStop({
  page,
  candidates,
  limits,
}: TabStopChoice): Date | null {
  const pageKey = writePageKey(page)
  const datesOnPage = candidates.filter(function isOnPage(date) {
    return (
      date != null && writePageKey({ view: page.view, month: date }) == pageKey
    )
  })

  const choices = [...datesOnPage, ...listPageDates(page)]
  const allowedChoice = choices.find(function isAllowed(date) {
    return date != null && isPeriodAllowed(page.view, date, limits)
  })

  return allowedChoice ?? null
}

function readPeriod(view: CalendarView, date: Date): Period {
  const year = date.getFullYear()
  const monthIndex = date.getMonth()

  switch (view) {
    case 'days':
      return { firstDay: date, lastDay: date }

    case 'months':
      return {
        firstDay: new Date(year, monthIndex, 1),
        lastDay: new Date(year, monthIndex + 1, 0),
      }

    case 'years':
      return {
        firstDay: new Date(year, 0, 1),
        lastDay: new Date(year, MONTHS_IN_YEAR, 0),
      }
  }
}

function isAfterStart(day: Date, { minDate }: CalendarLimits): boolean {
  return minDate == null || readDayStamp(day) >= readDayStamp(minDate)
}

function isBeforeEnd(day: Date, { maxDate }: CalendarLimits): boolean {
  return maxDate == null || readDayStamp(day) <= readDayStamp(maxDate)
}
