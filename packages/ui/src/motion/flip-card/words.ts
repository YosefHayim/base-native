export interface FlipCardWords {
  showBack: string
  showFront: string
}

export const englishWords = {
  // Only heard, with a screen reader.
  showBack: 'Show the back',
  showFront: 'Show the front',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    flipCard: FlipCardWords
  }
}
