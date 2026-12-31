import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    dropToAdd: DropToAddWords
  }
}

type OwnWords = typeof englishDropToAddWords

export interface DropToAddWords extends OwnWords, Pick<SharedWords, 'cancel'> {}

interface DropToAddPlace {
  position: number
  count: number
}

export const englishDropToAddWords = {
  hint: 'Drag the plus to where it belongs',
  placeHint: 'Above which row?',
  empty: 'Nothing here yet',
  // Only heard, with a screen reader.
  add: 'Add a row',
  addHere: 'Press again to add it here',
  moveUp: 'One place up',
  moveDown: 'One place down',
  notAdded: 'Nothing added',
  describePlace({ position, count }: DropToAddPlace) {
    return `Place ${position} of ${count}`
  },
  describeAdded({ position, count }: DropToAddPlace) {
    return `Added at place ${position} of ${count}`
  },
}
