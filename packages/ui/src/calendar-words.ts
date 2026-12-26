import {
  type CalendarPage,
  type CalendarView,
  readFirstYearOnPage,
  YEARS_ON_PAGE,
} from './calendar-periods'

// Words that are only read aloud, except `today`, which is also on its button.
export interface CalendarLabels {
  today: string
  chooseMonth: string
  chooseYear: string
  backToDays: string
  previousMonth: string
  nextMonth: string
  previousYear: string
  nextYear: string
  previousYears: string
  nextYears: string
  days: string
  months: string
  years: string
}

interface PageWords {
  viewName: string
  titleHint: string
  previousLabel: string
  nextLabel: string
}

export const defaultCalendarLabels: CalendarLabels = {
  today: 'Today',
  chooseMonth: 'Choose a month',
  chooseYear: 'Choose a year',
  backToDays: 'Back to the days',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Previous 12 years',
  nextYears: 'Next 12 years',
  days: 'Days',
  months: 'Months',
  years: 'Years',
}

export function readPageWords(
  view: CalendarView,
  labels: CalendarLabels,
): PageWords {
  switch (view) {
    case 'days':
      return {
        viewName: labels.days,
        titleHint: labels.chooseMonth,
        previousLabel: labels.previousMonth,
        nextLabel: labels.nextMonth,
      }

    case 'months':
      return {
        viewName: labels.months,
        titleHint: labels.chooseYear,
        previousLabel: labels.previousYear,
        nextLabel: labels.nextYear,
      }

    case 'years':
      return {
        viewName: labels.years,
        titleHint: labels.backToDays,
        previousLabel: labels.previousYears,
        nextLabel: labels.nextYears,
      }
  }
}

export function writePageTitle({ view, month }: CalendarPage): string {
  switch (view) {
    case 'days':
      return writeMonthAndYear(month)

    case 'months':
      return writeYear(month)

    case 'years': {
      const firstYear = readFirstYearOnPage(month.getFullYear())
      const lastYear = firstYear + YEARS_ON_PAGE - 1
      const firstTitle = writeYear(new Date(firstYear, 0, 1))
      const lastTitle = writeYear(new Date(lastYear, 0, 1))

      return `${firstTitle} – ${lastTitle}`
    }
  }
}

export function writeMonthAndYear(month: Date): string {
  const formatter = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  })

  return formatter.format(month)
}

export function writeShortMonth(month: Date): string {
  const formatter = new Intl.DateTimeFormat(undefined, { month: 'short' })

  return formatter.format(month)
}

export function writeYear(month: Date): string {
  const formatter = new Intl.DateTimeFormat(undefined, { year: 'numeric' })

  return formatter.format(month)
}
