// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    candleTimer: CandleTimerWords
  }
}

export interface CandleTimerWords {
  timerName: string
  light: string
  blowOut: string
  burnedDown: string
  lessThanAMinuteLeft: string
  minutesLeft: (minutes: number) => string
}

export const englishCandleTimerWords = {
  // Only heard, with a screen reader.
  timerName: 'Candle timer',
  light: 'Light the candle',
  blowOut: 'Blow out the candle',
  burnedDown: 'The candle has burned down',
  lessThanAMinuteLeft: 'Less than a minute left',
  minutesLeft(minutes: number) {
    if (minutes == 1) {
      return '1 minute left'
    }

    return `${minutes} minutes left`
  },
}
