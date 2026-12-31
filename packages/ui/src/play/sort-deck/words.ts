import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sortDeck: SortDeckWords
  }
}

export interface SortDeckWords extends Pick<SharedWords, 'undo'> {
  cardsLeft: (count: number) => string
  cardsToSort: string
}

export const englishWords = {
  cardsLeft(count: number) {
    return `${count} left`
  },
  // Only heard, with a screen reader.
  cardsToSort: 'Cards to sort',
}
