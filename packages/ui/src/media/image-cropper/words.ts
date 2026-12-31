export interface ImageCropperWords {
  photo: string
  hint: string
  zoom: string
  turn: string
  quarterTurn: string
  reset: string
  moveLeft: string
  moveRight: string
  moveUp: string
  moveDown: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    imageCropper: ImageCropperWords
  }
}

export const englishImageCropperWords = {
  // Only heard, with a screen reader.
  photo: 'Photo in the frame',
  hint: 'Arrow keys move the photo, plus and minus bring it closer',
  zoom: 'Closer',
  turn: 'Straighten',
  quarterTurn: 'Turn a quarter',
  reset: 'Start over',
  moveLeft: 'Move left',
  moveRight: 'Move right',
  moveUp: 'Move up',
  moveDown: 'Move down',
}
