// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    streakMap: StreakMapWords
  }
}

export interface StreakMapWords {
  noRecordOnDay: (date: string) => string
  amountOnDay: (amount: number, date: string) => string
  activeDays: (count: number) => string
  lessActivity: string
  moreActivity: string
  activity: string
}

export const englishWords = {
  noRecordOnDay(date: string) {
    return `No record on ${date}`
  },
  amountOnDay(amount: number, date: string) {
    return `${amount} on ${date}`
  },
  activeDays(count: number) {
    if (count == 1) {
      return '1 active day'
    }

    return `${count} active days`
  },
  lessActivity: 'Less',
  moreActivity: 'More',
  // Only heard, with a screen reader.
  activity: 'Activity',
}
