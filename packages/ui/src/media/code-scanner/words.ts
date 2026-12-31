// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    codeScanner: CodeScannerWords
  }
}

export interface CodeScannerWords {
  scannerName: string
  searching: string
  found: string
  invalid: string
  light: string
  typeCode: string
}

export const englishCodeScannerWords = {
  searching: 'Point the camera at a code',
  found: 'Found',
  invalid: 'This code is not valid here',
  typeCode: 'Type the code',
  // Only heard, with a screen reader.
  scannerName: 'Code scanner',
  light: 'Light',
}
