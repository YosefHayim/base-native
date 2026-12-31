// The workings of the recent searches: forgetting and bringing back. How they
// look is in recent-searches.tsx.
import { useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { forgetSearch } from '../search-screen/rules'
import { type SearchWords, useSearchWords } from '../search-screen/words'

export interface RecentSearchesProps {
  recent: readonly string[]
  // Searches worth a try, before anything is typed.
  ideas?: readonly string[]
  words?: Partial<SearchWords> | undefined
  onSearch: (text: string) => void
  onRecentChange: (recent: string[]) => void
  style?: StyleProp<ViewStyle>
}

export function useRecentSearches({
  recent,
  ideas = [],
  words: passedWords,
  onRecentChange,
}: RecentSearchesProps) {
  const words = useSearchWords(passedWords)
  // The list before the last removal, to bring it back.
  const [removedFrom, setRemovedFrom] = useState<readonly string[] | null>(null)

  function changeRecent(nextRecent: string[]) {
    setRemovedFrom(recent)
    onRecentChange(nextRecent)
  }

  function clear() {
    changeRecent([])
  }

  function forget(text: string) {
    const nextRecent = forgetSearch(recent, text)

    changeRecent(nextRecent)
  }

  function undo() {
    if (removedFrom != null) {
      onRecentChange([...removedFrom])
      setRemovedFrom(null)
    }
  }

  const canUndo = removedFrom != null

  return {
    words,
    recent,
    ideas,
    canUndo,
    hasNothing: recent.length == 0 && ideas.length == 0 && canUndo == false,
    clear,
    forget,
    undo,
  }
}
