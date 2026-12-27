// Every word the viewer brings itself.
export interface DocumentViewerLabels {
  page: string
  search: string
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
  loading: string
  failed: string
  retry: string
  formatPage: (pageNumber: number, pageCount: number) => string
  formatHit: (hitNumber: number, hitCount: number) => string
}

export const englishViewerLabels: DocumentViewerLabels = {
  page: 'Page',
  search: 'Search',
  closeSearch: 'Close search',
  previousHit: 'Previous hit',
  nextHit: 'Next hit',
  noHits: 'Not found',
  searching: 'Searching',
  zoomIn: 'Larger',
  zoomOut: 'Smaller',
  zoomBack: 'Fit the width',
  showPages: 'Show small pages',
  hidePages: 'Hide small pages',
  loading: 'Opening the document',
  failed: 'The document did not open',
  retry: 'Try again',
  formatPage: formatPageInEnglish,
  formatHit: formatHitInEnglish,
}

function formatPageInEnglish(pageNumber: number, pageCount: number): string {
  return `Page ${pageNumber} of ${pageCount}`
}

function formatHitInEnglish(hitNumber: number, hitCount: number): string {
  return `${hitNumber} of ${hitCount}`
}
