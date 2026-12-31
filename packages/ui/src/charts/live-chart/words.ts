// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    liveChart: LiveChartWords
  }
}

export interface LiveChartWords {
  live: string
  paused: string
  connectionLost: string
  noData: string
  now: string
  pause: string
  goOn: string
  empty: string
  timeAgo: (seconds: number) => string
  // How many values came in while the chart stands still.
  newValues: (count: number) => string
}

export const englishWords = {
  live: 'Live',
  paused: 'Paused',
  connectionLost: 'Connection lost',
  noData: 'No data',
  now: 'now',
  // Only heard, with a screen reader.
  pause: 'Pause',
  // Only heard, with a screen reader.
  goOn: 'Continue',
  empty: 'Waiting for the first value',
  timeAgo(seconds: number) {
    if (seconds < 60) {
      return `${seconds} s ago`
    }

    const minutes = Math.floor(seconds / 60)
    const restSeconds = seconds % 60

    if (restSeconds == 0) {
      return `${minutes} min ago`
    }

    return `${minutes} min ${restSeconds} s ago`
  },
  newValues(count: number) {
    return `${count} new`
  },
}
