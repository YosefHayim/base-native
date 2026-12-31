// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    pagination: PaginationWords
  }
}

export interface PaginationWords {
  previous: string
  next: string
  pagination: string
  goToPreviousPage: string
  goToNextPage: string
  morePages: string
}

export const englishPaginationWords = {
  previous: 'Previous',
  next: 'Next',
  // Only heard, with a screen reader.
  pagination: 'pagination',
  goToPreviousPage: 'Go to previous page',
  goToNextPage: 'Go to next page',
  morePages: 'More pages',
}
