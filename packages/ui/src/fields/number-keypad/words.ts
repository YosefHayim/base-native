// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    numberKeypad: NumberKeypadWords
  }
}

export interface NumberKeypadWords {
  keypad: string
  decimalSign: string
  delete: string
  deleteEverything: string
}

export const englishNumberKeypadWords = {
  // Only heard, with a screen reader.
  keypad: 'Number keypad',
  decimalSign: 'Decimal sign',
  delete: 'Delete',
  deleteEverything: 'Delete everything',
}
