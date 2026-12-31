// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    barsWithLine: BarsWithLineWords
  }
}

export interface BarsWithLineWords {
  empty: string
  // Only heard, with a screen reader.
  noNumber: string
}

export const englishWords = {
  empty: 'No numbers yet',
  // Only heard, with a screen reader.
  noNumber: 'no number',
}
