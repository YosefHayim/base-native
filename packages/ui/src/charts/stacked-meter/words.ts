export interface StackedMeterWords {
  free: (amount: string) => string
  over: (amount: string) => string
  usedOf: (used: string, total: string) => string
  // Under a chosen part: what there would be if it were gone.
  freeWithout: (amount: string) => string
  // The name of what is left in the list of parts.
  freeLabel: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    stackedMeter: StackedMeterWords
  }
}

export const englishStackedMeterWords: StackedMeterWords = {
  free(amount) {
    return `${amount} free`
  },
  over(amount) {
    return `${amount} too much`
  },
  usedOf(used, total) {
    return `${used} of ${total}`
  },
  freeWithout(amount) {
    return `${amount} free without it`
  },
  freeLabel: 'Free',
}
