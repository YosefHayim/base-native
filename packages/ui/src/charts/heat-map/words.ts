// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    heatMap: HeatMapWords
  }
}

export interface HeatMapWords {
  noData: string
}

export const englishWords = {
  noData: 'No data',
}
