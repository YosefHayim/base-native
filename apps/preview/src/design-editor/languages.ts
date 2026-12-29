import type { Direction } from 'touchmade/direction'
import { french } from 'touchmade/kit/languages/french'
import { german } from 'touchmade/kit/languages/german'
import { hebrew } from 'touchmade/kit/languages/hebrew'
import type { LanguageChoices } from 'touchmade/language'

export type EditorLanguage = 'english' | 'german' | 'french' | 'hebrew'

// The words that every control shares also go into a new app. The page shows a
// calendar too, and its words are an example of a group for one control.
const germanWithCalendar: LanguageChoices = {
  ...german,
  words: {
    ...german.words,
    calendar: {
      chooseMonth: 'Monat wählen',
      chooseYear: 'Jahr wählen',
      backToDays: 'Zurück zu den Tagen',
      previousMonth: 'Voriger Monat',
      nextMonth: 'Nächster Monat',
      previousYear: 'Voriges Jahr',
      nextYear: 'Nächstes Jahr',
      previousYears: 'Vorige 12 Jahre',
      nextYears: 'Nächste 12 Jahre',
      days: 'Tage',
      months: 'Monate',
      years: 'Jahre',
    },
  },
}

const frenchWithCalendar: LanguageChoices = {
  ...french,
  words: {
    ...french.words,
    calendar: {
      chooseMonth: 'Choisir un mois',
      chooseYear: 'Choisir une année',
      backToDays: 'Retour aux jours',
      previousMonth: 'Mois précédent',
      nextMonth: 'Mois suivant',
      previousYear: 'Année précédente',
      nextYear: 'Année suivante',
      previousYears: '12 années précédentes',
      nextYears: '12 années suivantes',
      days: 'Jours',
      months: 'Mois',
      years: 'Années',
    },
  },
}

const hebrewWithCalendar: LanguageChoices = {
  ...hebrew,
  words: {
    ...hebrew.words,
    calendar: {
      chooseMonth: 'בחירת חודש',
      chooseYear: 'בחירת שנה',
      backToDays: 'חזרה לימים',
      previousMonth: 'החודש הקודם',
      nextMonth: 'החודש הבא',
      previousYear: 'השנה הקודמת',
      nextYear: 'השנה הבאה',
      previousYears: '12 השנים הקודמות',
      nextYears: '12 השנים הבאות',
      days: 'ימים',
      months: 'חודשים',
      years: 'שנים',
    },
  },
}

// The controls speak English by themselves, so English needs no choices.
export function readLanguageChoices(
  language: EditorLanguage,
): LanguageChoices | null {
  switch (language) {
    case 'english':
      return null

    case 'german':
      return germanWithCalendar

    case 'french':
      return frenchWithCalendar

    case 'hebrew':
      return hebrewWithCalendar
  }
}

export function readDirection(language: EditorLanguage): Direction {
  if (language == 'hebrew') {
    return 'rtl'
  }

  return 'ltr'
}
