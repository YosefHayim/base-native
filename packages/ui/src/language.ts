// The words of the calendar, which an app can change. Most are only read aloud.
export interface Words {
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

export type WeekStart = 'sunday' | 'monday' | 'saturday'

export interface LanguageChoices {
  // Such as de-DE. Without one, dates and numbers follow the phone.
  locale?: string
  weekStartsOn?: WeekStart
  words?: Partial<Words>
}

export interface Language {
  // What the app wrote. A language inside this one takes over the rest from it.
  choices: LanguageChoices
  locale: string | undefined
  weekStartsOn: WeekStart
  words: Words
}

const englishWords: Words = {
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

export function createLanguage(choices: LanguageChoices): Language {
  const { locale, weekStartsOn = 'sunday', words } = choices

  return {
    choices,
    locale,
    weekStartsOn,
    words: { ...englishWords, ...words },
  }
}

export const defaultLanguage = createLanguage({})

export function joinLanguages(outer: Language, inner: Language): Language {
  return createLanguage({
    ...outer.choices,
    ...inner.choices,
    words: { ...outer.choices.words, ...inner.choices.words },
  })
}
