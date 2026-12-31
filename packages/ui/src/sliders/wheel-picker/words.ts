import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    wheelPicker: WheelPickerWords
  }
}

export interface WheelPickerWords extends Pick<SharedWords, 'cancel'> {
  title: string
  confirm: string
}

export const englishWords = {
  title: 'Choose',
  confirm: 'Confirm',
}
