import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sourcePeek: SourcePeekWords
  }
}

export interface SourcePeekWords extends Pick<SharedWords, 'close'> {
  open: string
  sourceNumber: (number: string) => string
  previousSource: string
  nextSource: string
}

export const englishSourcePeekWords = {
  open: 'Open',
  // Only heard, with a screen reader.
  sourceNumber(number: string) {
    return `Source ${number}`
  },
  previousSource: 'Previous source',
  nextSource: 'Next source',
}
