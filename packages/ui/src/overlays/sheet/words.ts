import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sheet: SheetWords
  }
}

export interface SheetWords extends Pick<SharedWords, 'close'> {
  sheetHeight: string
}

export const englishSheetWords = {
  // Only heard, with a screen reader.
  sheetHeight: 'Sheet height',
}
