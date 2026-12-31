// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    tag: TagWords
  }
}

export interface TagWords {
  removeTag: (label: string) => string
}

export const englishTagWords = {
  // Only heard, with a screen reader.
  removeTag(label: string) {
    return `Remove ${label}`
  },
}
