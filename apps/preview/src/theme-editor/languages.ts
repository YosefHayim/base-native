import type { Direction } from 'base-native/direction'
import type { LanguageChoices } from 'base-native/language'

export type EditorLanguage = 'english' | 'german' | 'french' | 'hebrew'

const german: LanguageChoices = {
  locale: 'de-DE',
  weekStartsOn: 'monday',
  words: {
    shared: {
      back: 'Zurück',
      cancel: 'Abbrechen',
      clearSearch: 'Suche löschen',
      close: 'Schließen',
      copied: 'Kopiert',
      copy: 'Kopieren',
      done: 'Fertig',
      loading: 'Wird geladen',
      search: 'Suchen',
      send: 'Senden',
      today: 'Heute',
      tryAgain: 'Erneut versuchen',
      undo: 'Rückgängig',
    },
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

const french: LanguageChoices = {
  locale: 'fr-FR',
  weekStartsOn: 'monday',
  words: {
    shared: {
      back: 'Retour',
      cancel: 'Annuler',
      clearSearch: 'Effacer la recherche',
      close: 'Fermer',
      copied: 'Copié',
      copy: 'Copier',
      done: 'Terminé',
      loading: 'Chargement',
      search: 'Rechercher',
      send: 'Envoyer',
      today: "Aujourd'hui",
      tryAgain: 'Réessayer',
      undo: 'Annuler la dernière action',
    },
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

const hebrew: LanguageChoices = {
  locale: 'he-IL',
  weekStartsOn: 'sunday',
  words: {
    shared: {
      back: 'חזרה',
      cancel: 'ביטול',
      clearSearch: 'ניקוי החיפוש',
      close: 'סגירה',
      copied: 'הועתק',
      copy: 'העתקה',
      done: 'סיום',
      loading: 'בטעינה',
      search: 'חיפוש',
      send: 'שליחה',
      today: 'היום',
      tryAgain: 'לנסות שוב',
      undo: 'ביטול הפעולה',
    },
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
      return german

    case 'french':
      return french

    case 'hebrew':
      return hebrew
  }
}

export function readDirection(language: EditorLanguage): Direction {
  if (language == 'hebrew') {
    return 'rtl'
  }

  return 'ltr'
}
