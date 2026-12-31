// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    confirmSlider: ConfirmSliderWords
  }
}

export interface ConfirmSliderWords {
  pressAgain: string
  holdEnter: string
  doubleTap: string
}

export const englishConfirmSliderWords = {
  pressAgain: 'Press again to confirm',
  // Only heard, with a screen reader.
  holdEnter: 'Press and hold Enter to confirm',
  doubleTap: 'Double tap to confirm',
}
