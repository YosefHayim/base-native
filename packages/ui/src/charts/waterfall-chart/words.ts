// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    waterfallChart: WaterfallWords
  }
}

export interface WaterfallWords {
  end: string
  change: string
  sinceStart: string
  // Only heard, with a screen reader.
  balance: string
  empty: string
}

export const englishWords = {
  end: 'End',
  change: 'Change',
  sinceStart: 'Since the start',
  // Only heard, with a screen reader.
  balance: 'balance',
  empty: 'No changes yet',
}
