// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    dayRing: DayRingWords
  }
}

export interface DayRingWords {
  from: string
  to: string
  lengthMinutes: (minutes: number) => string
  lengthHours: (hours: number) => string
  // The minutes come with two digits, such as 05.
  lengthHoursAndMinutes: (hours: number, minutes: string) => string
}

export const englishDayRingWords = {
  from: 'From',
  to: 'To',
  lengthMinutes: function writeMinutes(minutes: number) {
    return `${minutes} min`
  },
  lengthHours: function writeHours(hours: number) {
    return `${hours} h`
  },
  lengthHoursAndMinutes: function writeBoth(hours: number, minutes: string) {
    return `${hours} h ${minutes}`
  },
}
