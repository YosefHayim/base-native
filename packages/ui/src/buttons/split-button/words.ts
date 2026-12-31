// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    splitButton: SplitButtonWords
  }
}

export interface SplitButtonWords {
  moreOptions: string
}

export const englishSplitButtonWords = {
  // Only heard, with a screen reader.
  moreOptions: 'More options',
}
