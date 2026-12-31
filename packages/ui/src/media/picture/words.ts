import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    picture: PictureWords
  }
}

export interface PictureWords extends Pick<SharedWords, 'tryAgain'> {
  broken: string
  tryAgainNamed: string
}

export const englishPictureWords = {
  broken: "This image didn't load",
  // Only heard, with a screen reader.
  tryAgainNamed: 'Try again: {label}',
}
