// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    thumbMenu: ThumbMenuWords
  }
}

export interface ThumbMenuWords {
  actions: string
}

export const englishThumbMenuWords = {
  // Only heard, with a screen reader.
  actions: 'Actions',
}
