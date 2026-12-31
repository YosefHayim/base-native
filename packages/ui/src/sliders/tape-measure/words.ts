export interface TapeMeasureWords {
  length: string
}

export const englishWords = {
  // Only heard, with a screen reader.
  length: 'Length',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    tapeMeasure: TapeMeasureWords
  }
}
