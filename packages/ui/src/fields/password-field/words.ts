// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    passwordField: PasswordFieldWords
  }
}

export interface PasswordFieldWords {
  password: string
  weak: string
  fair: string
  good: string
  strong: string
  capsLockOn: string
  strength: string
  showPassword: string
  hidePassword: string
  ruleMet: string
  ruleNotMet: string
}

export const englishPasswordFieldWords = {
  password: 'Password',
  weak: 'Weak',
  fair: 'Fair',
  good: 'Good',
  strong: 'Strong',
  capsLockOn: 'Caps Lock is on',
  // Only heard, with a screen reader.
  strength: 'Strength',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  ruleMet: 'done',
  ruleNotMet: 'not yet',
}
