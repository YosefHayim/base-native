// How the foot of a list works. How it looks is in list-footer.tsx.
import type { StyleProp, ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import type { ListFooterStatus } from './list-footer-next-page'
import {
  englishListFooterWords,
  type ListFooterWords,
} from './list-footer-words'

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
  return useWords('listFooter', englishListFooterWords, passedWords)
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
