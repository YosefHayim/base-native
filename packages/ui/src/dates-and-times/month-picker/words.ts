import { writeYear } from '../calendar/words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    monthPicker: MonthPickerWords
  }
}

export interface MonthPickerWords {
  chooseMonth: string
  chooseMonths: string
  chooseYear: string
  chooseLastMonth: string
  monthCount: (count: number) => string
  backToMonths: string
  previousYear: string
  nextYear: string
  previousYears: string
  nextYears: string
}

export const englishMonthPickerWords = {
  chooseMonth: 'Choose a month',
  chooseMonths: 'Choose the months',
  chooseYear: 'Choose a year',
  chooseLastMonth: 'Choose the last month',
  monthCount(count: number) {
    if (count == 1) {
      return '1 month'
    }

    return `${count} months`
  },
  // Only heard, with a screen reader.
  backToMonths: 'Back to the months',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Previous 12 years',
  nextYears: 'Next 12 years',
}

export type MonthPickerMode = 'month' | 'range' | 'year'

interface ChosenMonths {
  mode: MonthPickerMode
  from: Date | null
  to: Date | null
  locale: string | undefined
}

// What the field shows, or nothing before anything is chosen.
export function writeChosenMonths({
  mode,
  from,
  to,
  locale,
}: ChosenMonths): string {
  if (from == null) {
    return ''
  }

  if (mode == 'year') {
    return writeYear(from, locale)
  }

  if (mode == 'month') {
    return writeMonth(from, 'long', locale)
  }

  const firstMonth = writeMonth(from, 'short', locale)

  if (to == null) {
    return `${firstMonth} –`
  }

  const lastMonth = writeMonth(to, 'short', locale)

  if (firstMonth == lastMonth) {
    return firstMonth
  }

  return `${firstMonth} – ${lastMonth}`
}

function writeMonth(
  month: Date,
  length: 'long' | 'short',
  locale: string | undefined,
): string {
  const formatter = new Intl.DateTimeFormat(locale, {
    month: length,
    year: 'numeric',
  })

  return formatter.format(month)
}
