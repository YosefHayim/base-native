// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    scrollProgress: ScrollProgressWords
  }
}

// Words in braces become the real number.
export interface ScrollProgressWords {
  progress: string
  percentRead: string
  sections: string
  sectionNow: string
  wayBack: string
  toTheTop: string
}

export const englishScrollProgressWords = {
  sections: 'Sections',
  wayBack: 'Back to where you were',
  // Only heard, with a screen reader.
  progress: 'Reading progress',
  percentRead: '{percent}% read',
  sectionNow: 'Section {number} of {count}',
  toTheTop: 'Back to the top',
}
