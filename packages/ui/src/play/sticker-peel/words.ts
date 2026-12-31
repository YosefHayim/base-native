import type { StickerPlace } from './sticker-peel-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    stickerPeel: StickerPeelWords
  }
}

export interface StickerPeelWords {
  stickerSheet: string
  howToPlace: string
  placeTopLeft: string
  placeTop: string
  placeTopRight: string
  placeLeft: string
  placeMiddle: string
  placeRight: string
  placeBottomLeft: string
  placeBottom: string
  placeBottomRight: string
  stickerOnPage: (label: string, place: string) => string
  stickerBackOnSheet: (label: string) => string
  putOnPage: (place: string) => string
  putBackOnSheet: string
}

export const englishStickerPeelWords = {
  // Only heard, with a screen reader.
  stickerSheet: 'Sticker sheet',
  howToPlace: 'Press to put it on the page, then move it with the arrow keys',
  placeTopLeft: 'top left',
  placeTop: 'top',
  placeTopRight: 'top right',
  placeLeft: 'left',
  placeMiddle: 'middle',
  placeRight: 'right',
  placeBottomLeft: 'bottom left',
  placeBottom: 'bottom',
  placeBottomRight: 'bottom right',
  stickerOnPage(label: string, place: string) {
    return `${label}, on the page, ${place}`
  },
  stickerBackOnSheet(label: string) {
    return `${label}, back on the sheet`
  },
  putOnPage(place: string) {
    return `Put on the page, ${place}`
  },
  putBackOnSheet: 'Put back on the sheet',
}

export function listPlaceWords(
  words: StickerPeelWords,
): Record<StickerPlace, string> {
  return {
    topLeft: words.placeTopLeft,
    top: words.placeTop,
    topRight: words.placeTopRight,
    left: words.placeLeft,
    middle: words.placeMiddle,
    right: words.placeRight,
    bottomLeft: words.placeBottomLeft,
    bottom: words.placeBottom,
    bottomRight: words.placeBottomRight,
  }
}
