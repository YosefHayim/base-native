export type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds'
export type CountdownUnitWords = Record<CountdownUnit, string>

export interface CountdownWords extends CountdownUnitWords {
  shortDays: string
  shortHours: string
  shortMinutes: string
  shortSeconds: string
  countDays: (count: number) => string
  countHours: (count: number) => string
  countMinutes: (count: number) => string
  timeLeft: (counts: string) => string
  lastMinute: string
  timeIsUp: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    countdown: CountdownWords
  }
}

export const englishWords = {
  // Under the figures.
  days: 'Days',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  // Right behind the figures, such as 02h 15m.
  shortDays: 'd',
  shortHours: 'h',
  shortMinutes: 'm',
  shortSeconds: 's',
  // Only heard, with a screen reader.
  countDays(count: number) {
    if (count == 1) {
      return '1 day'
    }

    return `${count} days`
  },
  countHours(count: number) {
    if (count == 1) {
      return '1 hour'
    }

    return `${count} hours`
  },
  countMinutes(count: number) {
    if (count == 1) {
      return '1 minute'
    }

    return `${count} minutes`
  },
  // The counts from above, such as "1 day, 4 hours".
  timeLeft(counts: string) {
    return `${counts} left`
  },
  lastMinute: 'Less than a minute left',
  timeIsUp: 'Time is up',
}
