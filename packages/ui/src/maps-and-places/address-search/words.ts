import type { AddressSearchBoxWords } from './address-search-box'

export interface AddressSearchFieldWords extends AddressSearchBoxWords {
  searchAgain: string
  optional: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    addressSearch: AddressSearchWords
  }
}

export interface AddressSearchWords extends AddressSearchFieldWords {
  address: string
  startTyping: string
  street: string
  apartment: string
  city: string
  state: string
  zipCode: string
}

export const englishAddressSearchWords = {
  address: 'Address',
  startTyping: 'Start typing your street',
  street: 'Street and number',
  apartment: 'Apartment or floor',
  city: 'City',
  state: 'State',
  zipCode: 'ZIP code',
  byHand: 'Enter it by hand',
  searchAgain: 'Search again',
  optional: 'optional',
  noMatch: 'No address found. Check the spelling, or enter it by hand.',
  failed: 'The search is not working right now.',
  // Only heard, with a screen reader.
  clear: 'Clear',
  searching: 'Searching',
  found(count: number) {
    if (count == 1) {
      return '1 address found'
    }

    return `${count} addresses found`
  },
}
