// How the foot of a list works. How it looks is in list-footer.tsx.
import type { StyleProp, ViewStyle } from 'react-native'

import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import type { ListFooterStatus } from './list-footer-next-page'

interface ListFooterWords extends Pick<SharedWords, 'tryAgain'> {
  loadMore: string
  loadingMore: string
  loadingFailed: string
  endReached: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    listFooter: ListFooterWords
  }
}

const englishWords = {
  loadMore: 'Load more',
  loadingFailed: 'Could not load more.',
  endReached: 'You have seen everything',
  // Only heard, with a screen reader.
  loadingMore: 'Loading more',
}

export interface ListFooterProps {
  status: ListFooterStatus
  onLoadMore: () => void
  automatic?: boolean
  onRetry?: () => void
  words?: SomeWords<ListFooterWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useListFooterWords(
  passedWords: SomeWords<ListFooterWords> | undefined,
) {
  return useWords('listFooter', englishWords, passedWords)
}

interface ListFooterAnnouncementProps {
  status: ListFooterStatus
  words: ListFooterWords
}

// Says each new status with a screen reader.
export function ListFooterAnnouncement({
  status,
  words,
}: ListFooterAnnouncementProps) {
  const spokenWords = pickSpokenWords(status, words)

  return <Announcement words={spokenWords} />
}

function pickSpokenWords(
  status: ListFooterStatus,
  words: ListFooterWords,
): string {
  switch (status) {
    case 'idle':
      return ''

    case 'loading':
      return words.loadingMore

    case 'error':
      return words.loadingFailed

    case 'end':
      return words.endReached
  }
}

interface EndReached {
  status: ListFooterStatus
  onLoadMore: () => void
}

// A FlatList says that its end is reached again and again, also while a page is
// on its way. This loads only when there is something to load.
export function createEndReached({ status, onLoadMore }: EndReached) {
  return function loadAtTheEnd() {
    if (status == 'idle') {
      onLoadMore()
    }
  }
}
