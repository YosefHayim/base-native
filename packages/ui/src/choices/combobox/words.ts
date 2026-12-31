export interface ComboboxWords {
  showChoices: string
  clearChoice: string
  removeChoice: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    combobox: ComboboxWords
  }
}

export const englishComboboxWords: ComboboxWords = {
  // Only heard, with a screen reader.
  showChoices: 'Show choices',
  clearChoice: 'Clear',
  removeChoice: 'Remove',
}
