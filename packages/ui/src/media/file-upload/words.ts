// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    fileUpload: FileUploadWords
  }
}

export interface FileUploadWords {
  removeFile: (fileName: string) => string
}

export const englishFileUploadWords = {
  // Only heard, with a screen reader.
  removeFile: function writeRemoveFile(fileName: string) {
    return `Remove ${fileName}`
  },
}
