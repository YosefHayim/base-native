export interface DetailListWords {
  notSet: string
  copy: string
  copied: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    detailList: DetailListWords
  }
}

export const englishDetailListWords = {
  notSet: 'Not set',
}
