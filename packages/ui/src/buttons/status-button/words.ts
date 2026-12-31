import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    statusButton: StatusButtonWords
  }
}

export interface StatusButtonWords
  extends Pick<SharedWords, 'loading' | 'tryAgain'> {
  finished: string
  failed: string
}

export const englishStatusButtonWords = {
  // Seen for a moment on a button that has the room for it, and heard.
  finished: 'Done',
  // Only heard, with a screen reader.
  failed: 'Failed',
}
