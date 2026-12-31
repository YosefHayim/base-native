// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    scratchCard: typeof englishWords
  }
}

export const englishWords = {
  scratchHere: 'Scratch here',
  reveal: 'Reveal',
}
