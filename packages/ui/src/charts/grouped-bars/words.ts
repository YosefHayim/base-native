import type { StripWords } from './grouped-bars-strip'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    groupedBars: GroupedBarsWords
  }
}

export interface GroupedBarsWords extends StripWords {
  empty: string
}

export const englishWords = {
  empty: 'Nothing to show yet',
  // Only heard, with a screen reader.
  span: 'Shown part',
  spanStart: 'Start of the shown part',
  spanEnd: 'End of the shown part',
}
