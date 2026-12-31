export interface TrendLineWords {
  up: (change: string) => string
  down: (change: string) => string
  unchanged: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    trendLine: TrendLineWords
  }
}

export const englishWords = {
  // Only heard, with a screen reader.
  up(change: string) {
    return `up ${change}`
  },
  down(change: string) {
    return `down ${change}`
  },
  unchanged: 'unchanged',
}
