import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    signaturePad: SignaturePadWords
  }
}

export interface SignaturePadWords extends Pick<SharedWords, 'undo'> {
  signHere: string
  clear: string
  signed: string
  notSigned: string
}

export const englishSignaturePadWords = {
  signHere: 'Sign here',
  clear: 'Clear',
  // Only heard, with a screen reader.
  signed: 'signed',
  notSigned: 'not signed',
}
