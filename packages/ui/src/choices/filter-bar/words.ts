export interface FilterBarWords {
  addFilter: string
  remove: string
  clear: string
  or: (earlier: string, last: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    filterBar: FilterBarWords
  }
}

export const englishFilterBarWords: FilterBarWords = {
  addFilter: 'Add a filter',
  remove: 'Remove',
  clear: 'Clear',
  // Between the last two choices, such as "Travel or Food".
  or(earlier, last) {
    return `${earlier} or ${last}`
  },
}
