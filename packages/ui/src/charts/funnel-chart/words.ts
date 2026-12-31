// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    funnelChart: FunnelChartWords
  }
}

export interface FunnelChartWords {
  ofEveryone: string
  ofStepBefore: string
  leftBeforeThis: string
  biggestDrop: string
}

export const englishWords = {
  ofEveryone: 'of everyone',
  ofStepBefore: 'of the step before',
  leftBeforeThis: 'left before this',
  biggestDrop: 'Biggest drop',
}
