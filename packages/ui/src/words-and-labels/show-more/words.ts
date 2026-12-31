// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    showMore: ShowMoreWords
  }
}

export interface ShowMoreWords {
  showMore: string
  showLess: string
}

export const englishShowMoreWords = {
  showMore: 'Show more',
  showLess: 'Show less',
}
