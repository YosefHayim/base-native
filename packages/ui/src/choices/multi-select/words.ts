import type { MultiSelectWords } from './multi-select-list'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    multiSelect: MultiSelectWords
  }
}

// "Search" is not here: it is a word that every control shares.
export const englishMultiSelectWords = {
  selectAll: 'Select all',
  clearAll: 'Clear all',
  nothingFound: 'Nothing found',
  chosenCount(count: number, limit: number | null) {
    if (limit == null) {
      return `${count} chosen`
    }

    return `${count} of ${limit} chosen`
  },
  remove(label: string) {
    return `Remove ${label}`
  },
}
