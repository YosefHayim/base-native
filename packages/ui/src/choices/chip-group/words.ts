export interface ChipGroupWords {
  more: (count: number) => string
  fewer: string
  chosenCount: (count: number, limit: number) => string
  // Someone pressed one more than the limit.
  limitReached: (limit: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    chipGroup: ChipGroupWords
  }
}

export const englishChipGroupWords: ChipGroupWords = {
  more(count) {
    return `${count} more`
  },
  fewer: 'Show fewer',
  chosenCount(count, limit) {
    return `${count} of ${limit}`
  },
  limitReached(limit) {
    return `${limit} at most`
  },
}
