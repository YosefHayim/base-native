export interface RankedListWords {
  ofEverything: string
  behindNext: string
  aheadOfNext: string
  empty: string
  showFewer: string
  showAll: (count: number) => string
  // Only heard, with a screen reader.
  place: (place: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    rankedList: RankedListWords
  }
}

export const englishWords = {
  ofEverything: 'of everything',
  behindNext: 'behind the next one up',
  aheadOfNext: 'ahead of the next one',
  empty: 'Nothing to compare yet',
  showFewer: 'Show fewer',
  showAll(count: number) {
    return `Show all ${count}`
  },
  // Only heard, with a screen reader.
  place(place: number) {
    return `Place ${place}`
  },
}
