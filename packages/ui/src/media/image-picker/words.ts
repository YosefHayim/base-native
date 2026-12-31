// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    imagePicker: ImagePickerWords
  }
}

export interface ImagePickerWords {
  choose: string
  chooseAnother: string
  light: string
  contrast: string
  color: string
  warmth: string
  showOriginal: string
  // One line under the photo. It says what can be done next.
  pickTool: string
  pickBand: string
  fineTune: string
  original: string
  failed: string
}

export const englishImagePickerWords = {
  choose: 'Choose a photo',
  light: 'Light',
  contrast: 'Contrast',
  color: 'Color',
  warmth: 'Warmth',
  pickTool: 'Pick what to change',
  pickBand: 'Press what looks right',
  fineTune: 'Slide on the photo to tune',
  original: 'The photo as it was',
  failed: "This photo didn't load",
  // Only heard, with a screen reader.
  chooseAnother: 'Choose another photo',
  showOriginal: 'Show the photo as it was',
}
