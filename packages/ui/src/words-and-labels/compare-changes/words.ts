export interface CompareChangesWords {
  before: string
  after: string
  noChanges: string
  removedCount: (count: number) => string
  addedCount: (count: number) => string
  // The button in place of lines that are the same in both versions.
  unchangedCount: (count: number) => string
  removedLine: (text: string) => string
  addedLine: (text: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    compareChanges: CompareChangesWords
  }
}

export const englishCompareChangesWords: CompareChangesWords = {
  before: 'Before',
  after: 'After',
  noChanges: 'No changes',
  removedCount(count) {
    return `${count} removed`
  },
  addedCount(count) {
    return `${count} added`
  },
  // The button in place of lines that are the same in both versions.
  unchangedCount(count) {
    return `${count} lines without a change`
  },
  // Only heard, with a screen reader.
  removedLine(text) {
    return `Removed: ${text}`
  },
  addedLine(text) {
    return `Added: ${text}`
  },
}
