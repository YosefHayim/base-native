import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    imageViewer: ImageViewerWords
  }
}

export interface ImageViewerWords extends Pick<SharedWords, 'close'> {
  earlier: string
  later: string
  zoomIn: string
  zoomOut: string
  joinWord: string
  zoomMark: string
}

export const englishImageViewerWords = {
  // Stands between two numbers, such as "1 of 3".
  joinWord: 'of',
  // Stands behind a number, such as "2×".
  zoomMark: '×',
  // Only heard, with a screen reader.
  earlier: 'Previous',
  later: 'Next',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
}
