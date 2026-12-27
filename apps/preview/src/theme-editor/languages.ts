import type { LanguageChoices } from 'base-native/language'

export type EditorLanguage = 'english' | 'german' | 'french'

const german: LanguageChoices = {
  locale: 'de-DE',
  weekStartsOn: 'monday',
  words: {
    shared: {
      cancel: 'Abbrechen',
      close: 'Schließen',
      copied: 'Kopiert',
      copy: 'Kopieren',
      search: 'Suchen',
      today: 'Heute',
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
      cancel: 'Annuler',
      close: 'Fermer',
      copied: 'Copié',
      copy: 'Copier',
      search: 'Rechercher',
      today: "Aujourd'hui",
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
  }
}
