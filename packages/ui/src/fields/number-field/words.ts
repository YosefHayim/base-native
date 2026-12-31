// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    numberField: NumberFieldWords
  }
}

export interface NumberFieldWords {
  lowest: (amount: string) => string
  highest: (amount: string) => string
  decrease: string
  increase: string
}

export const englishNumberFieldWords = {
  lowest: function writeLowest(amount: string) {
    return `Lowest: ${amount}`
  },
  highest: function writeHighest(amount: string) {
    return `Highest: ${amount}`
  },
  // Only heard, with a screen reader.
  decrease: 'Decrease',
  increase: 'Increase',
}
