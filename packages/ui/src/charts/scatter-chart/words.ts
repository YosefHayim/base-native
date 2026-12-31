// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    scatterChart: ScatterChartWords
  }
}

export interface ScatterChartWords {
  trend: string
  empty: string
}

export const englishWords = {
  trend: 'Trend',
  empty: 'No points yet',
}
