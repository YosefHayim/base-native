import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    fileUpload: FileUploadWords
  }
}

export interface FileUploadWords extends Pick<SharedWords, 'tryAgain'> {
  addFile: string
  uploading: string
  complete: string
  failed: string
  removeFile: (fileName: string) => string
}

export const englishFileUploadWords = {
  addFile: 'Add a file',
  uploading: 'Uploading',
  // The file has arrived.
  complete: 'Complete',
  failed: 'Failed',
  // Only heard, with a screen reader.
  removeFile: function writeRemoveFile(fileName: string) {
    return `Remove ${fileName}`
  },
}
