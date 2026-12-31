import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    keyboardForm: KeyboardFormWords
  }
}

export interface KeyboardFormWords extends Pick<SharedWords, 'done'> {
  previousField: string
  nextField: string
}

export const englishKeyboardFormWords = {
  // Only heard, with a screen reader.
  previousField: 'Previous field',
  nextField: 'Next field',
}
