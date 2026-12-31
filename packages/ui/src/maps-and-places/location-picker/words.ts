import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    locationPicker: LocationPickerWords
  }
}

export interface LocationPickerWords extends Pick<SharedWords, 'tryAgain'> {
  confirm: string
  noAddress: string
  addressFailed: string
  myPlaceFailed: string
  map: string
  myPlace: string
  findingAddress: string
  moveNorth: string
  moveSouth: string
  moveEast: string
  moveWest: string
}

export const englishLocationPickerWords = {
  confirm: 'Use this place',
  noAddress: 'No address here',
  addressFailed: 'The address did not load',
  // Such as when the phone may not tell where it is.
  myPlaceFailed: 'Your place could not be found',
  // Only heard, with a screen reader.
  map: 'Map, move it with the arrow keys',
  myPlace: 'Go to my place',
  findingAddress: 'Finding the address',
  moveNorth: 'Move north',
  moveSouth: 'Move south',
  moveEast: 'Move east',
  moveWest: 'Move west',
}
