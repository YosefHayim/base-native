import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sectionHeader: SectionHeaderWords
  }
}

export interface SectionHeaderWords extends Pick<SharedWords, 'search'> {
  found: (found: number, total: number) => string
  closeSearch: string
}

export const englishWords = {
  // In place of the count, while somebody searches.
  found(found: number, total: number) {
    return `${found} of ${total}`
  },
  // Only heard, with a screen reader.
  closeSearch: 'Close search',
}
