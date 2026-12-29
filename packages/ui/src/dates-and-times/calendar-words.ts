import type { SharedWords } from '../design/language'
import {
  type CalendarPage,
  type CalendarView,
  readFirstYearOnPage,
  YEARS_ON_PAGE,
} from './calendar-periods'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    calendar: CalendarLabels
  }
}

// Words that are only read aloud, except `today`, which is also on its button.
export interface CalendarLabels extends Pick<SharedWords, 'today'> {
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

export const englishCalendarWords = {
  // Only heard, with a screen reader.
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

interface PageWords {
  viewName: string
  titleHint: string
  previousLabel: string
  nextLabel: string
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

// Without a locale these follow the phone.
export function writePageTitle(
  { view, month }: CalendarPage,
  locale: string | undefined,
): string {
  switch (view) {
    case 'days':
      return writeMonthAndYear(month, locale)

    case 'months':
      return writeYear(month, locale)

    case 'years': {
      const firstYear = readFirstYearOnPage(month.getFullYear())
      const lastYear = firstYear + YEARS_ON_PAGE - 1
      const firstTitle = writeYear(new Date(firstYear, 0, 1), locale)
      const lastTitle = writeYear(new Date(lastYear, 0, 1), locale)

      return `${firstTitle} – ${lastTitle}`
    }
  }
}

export function writeMonthAndYear(
  month: Date,
  locale: string | undefined,
): string {
  const formatter = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  })

  return formatter.format(month)
}

export function writeShortMonth(
  month: Date,
  locale: string | undefined,
): string {
  const formatter = new Intl.DateTimeFormat(locale, { month: 'short' })

  return formatter.format(month)
}

export function writeYear(month: Date, locale: string | undefined): string {
  const formatter = new Intl.DateTimeFormat(locale, { year: 'numeric' })

  return formatter.format(month)
}
