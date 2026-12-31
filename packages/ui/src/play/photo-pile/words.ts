// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    photoPile: PhotoPileWords
  }
}

export interface PhotoPileWords {
  opensPhoto: string
  putsPhotoBack: string
}

export const englishWords = {
  // Only heard, with a screen reader.
  opensPhoto: 'Opens the photo',
  putsPhotoBack: 'Puts the photo back',
}
