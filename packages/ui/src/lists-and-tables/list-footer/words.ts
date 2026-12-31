import type { SharedWords } from '../../design/language'

export interface ListFooterWords extends Pick<SharedWords, 'tryAgain'> {
  loadMore: string
  loadingMore: string
  loadingFailed: string
  endReached: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    listFooter: ListFooterWords
  }
}

export const englishListFooterWords = {
  loadMore: 'Load more',
  loadingFailed: 'Could not load more.',
  endReached: 'You have seen everything',
  // Only heard, with a screen reader.
  loadingMore: 'Loading more',
}
