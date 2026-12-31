import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    unlockScreen: UnlockWords
  }
}

export interface UnlockWords extends Pick<SharedWords, 'tryAgain'> {
  title: (name: string) => string
  face: string
  fingerprint: string
  passkey: string
  pin: string
  // What the button says. A PIN has a keypad instead.
  useFace: string
  useFingerprint: string
  usePasskey: string
  usePassword: string
  notMe: (name: string) => string
  // Said to a screen reader after each digit.
  typed: (typedCount: number, pinLength: number) => string
  open: string
  keypad: string
  deleteDigit: string
  deletePin: string
  failed: string
}

export const englishUnlockScreenWords = {
  title: function writeTitle(name: string) {
    return `Welcome back, ${name}`
  },
  face: 'Look at your phone to unlock',
  fingerprint: 'Touch the sensor to unlock',
  passkey: 'Unlock with your passkey',
  pin: 'Enter your PIN',
  useFace: 'Use Face ID',
  useFingerprint: 'Use my fingerprint',
  usePasskey: 'Use my passkey',
  usePassword: 'Use my password',
  notMe: function writeNotMe(name: string) {
    return `Not ${name}?`
  },
  open: 'Unlocked',
  failed: 'That didn’t go through. Check your connection and try again.',
  // Only heard, with a screen reader.
  typed: function writeTyped(typedCount: number, pinLength: number) {
    return `${typedCount} of ${pinLength}`
  },
  keypad: 'PIN',
  deleteDigit: 'Delete',
  deletePin: 'Delete everything',
}
