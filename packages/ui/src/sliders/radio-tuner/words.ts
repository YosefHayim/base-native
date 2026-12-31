// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    radioTuner: typeof englishWords
  }
}

export const englishWords = {
  // Only heard, with a screen reader.
  betweenStations: 'Between stations',
}
