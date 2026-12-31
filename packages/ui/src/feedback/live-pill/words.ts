export interface LivePillSpokenWords {
  details: string
  progress: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    livePill: LivePillSpokenWords
  }
}

export const englishWords = {
  // Only heard, with a screen reader.
  details: 'Details',
  progress: 'Progress',
}
