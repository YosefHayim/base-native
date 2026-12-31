import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { NewPasswordFieldWords } from '../screen-new-password-field'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    newPasswordScreen: NewPasswordScreenWords
  }
}

interface NewPasswordScreenWords extends Pick<SharedWords, 'back'> {
  title: string
  line: string
  password: string
  lengthRule: string
  save: string
  passwordMissing: string
  passwordWeak: string
  failed: string
  savedTitle: string
  savedLine: string
  // The button after saving.
  goOn: string
}

// Everything the screen says, also through its password field.
export interface NewPasswordWords
  extends NewPasswordScreenWords,
    NewPasswordFieldWords {}

export const englishNewPasswordScreenWords = {
  title: 'Choose a new password',
  line: 'Three or four words make a strong one.',
  password: 'New password',
  lengthRule: 'At least 8 characters',
  save: 'Save password',
  passwordMissing: 'Type a new password',
  passwordWeak: 'This password needs a little more',
  failed: "We couldn't save it. Check your connection and try again.",
  savedTitle: 'Password changed',
  savedLine: 'Use the new one the next time you sign in.',
  goOn: 'Continue',
}

// The words of the screen and of each of its areas.
export function useNewPasswordWords(
  passedWords: Partial<NewPasswordWords> | undefined,
) {
  return useWords(
    'newPasswordScreen',
    englishNewPasswordScreenWords,
    passedWords,
  )
}
