import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    searchBar: SearchBarWords
  }
}

export interface SearchBarWords
  extends Pick<SharedWords, 'search' | 'cancel' | 'clearSearch'> {
  searching: string
}

export const englishSearchBarWords = {
  // Only heard, with a screen reader.
  searching: 'Searching',
}
