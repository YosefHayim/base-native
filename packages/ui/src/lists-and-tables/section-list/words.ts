export interface SectionListWords {
  letters: string
  refreshing: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sectionList: SectionListWords
  }
}

export const englishSectionListWords = {
  // Only heard, with a screen reader.
  letters: 'Letters',
  refreshing: 'Refreshing',
}
