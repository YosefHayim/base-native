// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    confirmButton: ConfirmButtonWords
  }
}

export interface ConfirmButtonWords {
  yes: string
  no: string
}

export const englishConfirmButtonWords = {
  yes: 'Yes',
  no: 'No',
}
