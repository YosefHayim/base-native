import type { AddressBookRowWords } from './address-book-row'

export interface AddressBookWords extends AddressBookRowWords {
  // Over the addresses, unless they have their own label.
  sendTo: string
  add: string
  undo: string
  empty: string
  notRemoved: string
  removed: (name: string) => string
  // The default was removed, and the first address left took its place.
  nextDefault: (name: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    addressBook: AddressBookWords
  }
}

export const englishAddressBookWords = {
  sendTo: 'Send to',
  add: 'Add an address',
  defaultAddress: 'Default',
  edit: 'Edit',
  makeDefault: 'Make default',
  remove: 'Remove',
  empty: 'No saved addresses yet',
  notRemoved: 'This address could not be removed. Try again.',
  removed(name: string) {
    return `${name} removed.`
  },
  nextDefault(name: string) {
    return `${name} is the default now.`
  },
  // Only heard, with a screen reader.
  moreFor(name: string) {
    return `More for ${name}`
  },
}
