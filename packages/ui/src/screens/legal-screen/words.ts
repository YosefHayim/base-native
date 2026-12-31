import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

export interface LegalWords extends Pick<SharedWords, 'back'> {
  contents: string
  closeContents: string
  updated: (updatedOn: string) => string
  shortVersion: string
  fullText: string
  minutes: (minutes: number) => string
  // Say which of the two versions counts.
  whatCounts: string
  whatCountsInShort: string
  changed: string
  ask: string
  accept: string
  failed: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    legalScreen: LegalWords
  }
}

export const englishLegalScreenWords = {
  contents: 'Contents',
  updated(updatedOn: string) {
    return `Updated ${updatedOn}`
  },
  shortVersion: 'In short',
  fullText: 'Full text',
  minutes(minutes: number) {
    return `${minutes} min`
  },
  whatCounts:
    'Every part starts with what it means in plain words. The text below it is what counts.',
  whatCountsInShort:
    'This is only a summary, and the full text is what counts. Press a part to read all of it.',
  changed: 'Changed',
  ask: 'Ask us about this',
  accept: 'I agree',
  failed: "We couldn't save that. Check your connection and try again.",
  // Only heard, with a screen reader.
  closeContents: 'Close contents',
}

// The words of the screen and of each of its areas.
export function useLegalWords(passedWords: Partial<LegalWords> | undefined) {
  return useWords('legalScreen', englishLegalScreenWords, passedWords)
}
