// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    thinkingTrail: ThinkingTrailWords
  }
}

export interface ThinkingTrailWords {
  stepCount: (count: number) => string
  working: string
  failed: string
  waiting: string
}

export const englishThinkingTrailWords = {
  stepCount(count: number) {
    if (count == 1) {
      return '1 step'
    }

    return `${count} steps`
  },
  working: 'Working',
  failed: 'Failed',
  // Only heard, with a screen reader.
  waiting: 'Waiting',
}
