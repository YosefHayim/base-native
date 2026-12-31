import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    cascadePicker: CascadePickerWords
  }
}

export interface CascadePickerWords
  extends Pick<SharedWords, 'search' | 'loading' | 'tryAgain'> {
  choose: string
  nothingChosen: string
  nothingFound: string
  listFailed: string
}

export const englishCascadePickerWords = {
  choose: 'Choose',
  nothingChosen: 'Nothing chosen yet',
  nothingFound: 'Nothing found',
  listFailed: 'This list did not load',
}
