import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    placesMap: PlacesMapWords
  }
}

export interface PlacesMapWords extends Pick<SharedWords, 'close'> {
  placesInView: (count: number, shownCount: string) => string
  placesTogether: (count: number, shownCount: string) => string
  noPlacesInView: string
  showAllPlaces: string
  showMore: string
  myPlaceFailed: string
  useTwoFingers: string
  map: string
  zoomIn: string
  zoomOut: string
  myPlace: string
  youAreHere: string
}

export const englishPlacesMapWords = {
  // The button that opens the list of what the map shows now.
  placesInView(count: number, shownCount: string) {
    if (count == 1) {
      return '1 place in view'
    }

    return `${shownCount} places in view`
  },
  // Several at one address, or so close that they share one pin.
  placesTogether(count: number, shownCount: string) {
    if (count == 1) {
      return '1 place'
    }

    return `${shownCount} places`
  },
  noPlacesInView: 'No places in view',
  showAllPlaces: 'Show all places',
  showMore: 'Show more',
  // Such as when the phone may not tell where it is.
  myPlaceFailed: 'Your place could not be found',
  // In a browser on a phone, where one finger scrolls the page.
  useTwoFingers: 'Use two fingers to move the map',
  // Only heard, with a screen reader.
  map: 'Map, move it with the arrow keys, zoom with plus and minus',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  myPlace: 'Go to my place',
  youAreHere: 'You are here',
}
