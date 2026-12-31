// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    candlestickChart: CandlestickWords
  }
}

export interface CandlestickWords {
  open: string
  high: string
  low: string
  closingPrice: string
  volume: string
  empty: string
  // Below the chart, when several days share one candle.
  joinedDays: (dayCount: number) => string
}

export const englishWords = {
  open: 'Open',
  high: 'High',
  low: 'Low',
  closingPrice: 'Close',
  volume: 'Volume',
  empty: 'No prices yet',
  joinedDays(dayCount: number) {
    return `1 candle = ${dayCount} days`
  },
}
