export interface BubbleChoiceWords {
  chosenCount: (count: number, limit: number) => string
  // Someone picked one more than the limit.
  limitReached: (limit: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    bubbleChoice: BubbleChoiceWords
  }
}

export const englishBubbleChoiceWords: BubbleChoiceWords = {
  chosenCount(count, limit) {
    return `${count} of ${limit}`
  },
  limitReached(limit) {
    return `${limit} at most`
  },
}
