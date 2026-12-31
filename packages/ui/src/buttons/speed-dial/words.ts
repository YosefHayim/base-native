// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    speedDial: SpeedDialWords
  }
}

export interface SpeedDialWords {
  openActions: string
  closeActions: string
}

export const englishSpeedDialWords = {
  // Only heard, with a screen reader.
  openActions: 'Open the actions',
  closeActions: 'Close the actions',
}
