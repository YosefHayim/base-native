import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    documentViewer: DocumentViewerWords
  }
}

// Every word the viewer brings itself.
export interface DocumentViewerWords
  extends Pick<SharedWords, 'search' | 'tryAgain'> {
  page: string
  closeSearch: string
  previousHit: string
  nextHit: string
  noHits: string
  searching: string
  zoomIn: string
  zoomOut: string
  zoomBack: string
  showPages: string
  hidePages: string
  openingDocument: string
  failed: string
  formatPage: (pageNumber: number, pageCount: number) => string
  formatHit: (hitNumber: number, hitCount: number) => string
}

export const englishDocumentViewerWords = {
  noHits: 'Not found',
  failed: 'The document did not open',
  formatHit: function formatHit(hitNumber: number, hitCount: number) {
    return `${hitNumber} of ${hitCount}`
  },
  formatPage: function formatPage(pageNumber: number, pageCount: number) {
    return `Page ${pageNumber} of ${pageCount}`
  },
  // Only heard, with a screen reader.
  page: 'Page',
  closeSearch: 'Close search',
  previousHit: 'Previous hit',
  nextHit: 'Next hit',
  searching: 'Searching',
  zoomIn: 'Larger',
  zoomOut: 'Smaller',
  zoomBack: 'Fit the width',
  showPages: 'Show small pages',
  hidePages: 'Hide small pages',
  openingDocument: 'Opening the document',
}
