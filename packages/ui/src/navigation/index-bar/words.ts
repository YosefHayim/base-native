// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    indexBar: IndexBarWords
  }
}

export interface IndexBarWords {
  letters: string
}

export const englishIndexBarWords = {
  // Only heard, with a screen reader.
  letters: 'Letters',
}
