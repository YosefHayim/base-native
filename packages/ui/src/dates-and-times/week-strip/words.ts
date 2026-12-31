import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    weekStrip: WeekStripWords
  }
}

export interface WeekStripWords extends Pick<SharedWords, 'today'> {
  previousWeek: string
  nextWeek: string
  marked: (count: number) => string
}

export const englishWords = {
  // Only heard, with a screen reader.
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  marked: function writeMarked(count: number) {
    return `${count} marked`
  },
}
