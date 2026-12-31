// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    selectionBar: SelectionBarWords
  }
}

export interface SelectionBarWords {
  selected: (count: number) => string
  clearSelection: string
}

export const englishWords = {
  selected(count: number) {
    return `${count} selected`
  },
  // Only heard, with a screen reader.
  clearSelection: 'Clear selection',
}
