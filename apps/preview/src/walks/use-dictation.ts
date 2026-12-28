import type { DictationProblem } from './dictation-rules'

// Asking comes once, before the first word is heard. Loading is for the words of
// the language, which a browser may have to get first.
export type DictationStatus =
  'off' | 'asking' | 'loading' | 'listening' | DictationProblem

export interface Dictation {
  isSupported: boolean
  status: DictationStatus
  // Everything since it started, also what may still change.
  heardWords: string
  level: number
  start: () => void
  agree: () => void
  // Keeps what was heard.
  stop: () => void
  // Forgets what is still coming.
  close: () => void
}

// Somebody agrees once for all chats, until the page is loaded again.
export interface DictationAgreement {
  hasAgreed: boolean
  onAgree: () => void
}

// The keyboard of a phone has its own microphone. A button in your app needs a
// package for speech, and this is where it goes.
export function useDictation(_agreement: DictationAgreement): Dictation {
  return {
    isSupported: false,
    status: 'off',
    heardWords: '',
    level: 0,
    start() {},
    agree() {},
    stop() {},
    close() {},
  }
}
