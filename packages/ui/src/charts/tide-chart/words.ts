// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    tideChart: TideChartWords
  }
}

export interface TideChartWords {
  tideOfDay: string
  highTide: string
  lowTide: string
  rising: string
  falling: string
  steady: string
  risingUntil: (time: string) => string
  fallingUntil: (time: string) => string
  noHeight: string
  noTides: string
}

export const englishWords = {
  highTide: 'High tide',
  lowTide: 'Low tide',
  rising: 'Rising',
  falling: 'Falling',
  steady: 'Steady',
  risingUntil(time: string) {
    return `Rising until ${time}`
  },
  fallingUntil(time: string) {
    return `Falling until ${time}`
  },
  noHeight: 'No reading for this time',
  noTides: 'No tide times for this day',
  // Only heard, with a screen reader.
  tideOfDay: 'Tide of the day',
}
