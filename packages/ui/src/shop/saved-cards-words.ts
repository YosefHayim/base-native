import type { SavedCardsRowWords } from './saved-cards-row'

export interface SavedCardsWords extends SavedCardsRowWords {
  // Over the cards, unless they have their own label.
  payWith: string
  add: string
  edit: string
  done: string
  undo: string
  notRemoved: string
  empty: string
  removed: (card: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    savedCards: SavedCardsWords
  }
}

export const englishSavedCardsWords = {
  payWith: 'Pay with',
  add: 'Add a card',
  edit: 'Edit',
  remove: 'Remove',
  renew: 'Update',
  notRemoved: 'This card could not be removed. Try again.',
  empty: 'No saved cards yet',
  removed(card: string) {
    return `${card} removed`
  },
  expires(expiry: string) {
    return `Expires ${expiry}`
  },
  expiresSoon(expiry: string) {
    return `Expires soon, ${expiry}`
  },
  expired(expiry: string) {
    return `Expired ${expiry}`
  },
  // Only heard, with a screen reader.
  endingIn(lastDigits: string) {
    return `ending in ${lastDigits}`
  },
}
