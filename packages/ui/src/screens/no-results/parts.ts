// The workings of the page without results: which ways on find something, and
// what each is called. How it looks is in no-results.tsx.
import type { StyleProp, ViewStyle } from 'react-native'

import {
  type CheckedWay,
  countResults,
  type SearchAnswer,
  type SearchFilter,
  type SearchQuestion,
} from '../search-screen/rules'
import { type SearchWords, useSearchWords } from '../search-screen/words'
import { type SearchCall, useWaysOn } from '../use-search-answers'

export interface NoResultsProps {
  // What was asked, and the answer to it. With results, nothing is shown.
  answered: { question: SearchQuestion; answer: SearchAnswer }
  filters?: readonly SearchFilter[]
  // It searches again with small changes, to offer only what finds something.
  // At most this often, and never with 0.
  mostExtraSearches?: number
  words?: Partial<SearchWords> | undefined
  onSearch: SearchCall
  onTakeWay: (way: CheckedWay) => void
  // Write to you, or make it.
  onAsk?: ((text: string) => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function useNoResults({
  answered,
  filters = [],
  mostExtraSearches = 3,
  words: passedWords,
  onSearch,
  onTakeWay,
  onAsk,
}: NoResultsProps) {
  const words = useSearchWords(passedWords)
  const { question, answer } = answered
  const hasResults = countResults(answer) > 0
  let allowedSearches = mostExtraSearches

  // With results nothing is shown, so nothing is searched for.
  if (hasResults) {
    allowedSearches = 0
  }

  const ways = useWaysOn({
    question,
    answer,
    mostExtraSearches: allowedSearches,
    onSearch,
  })

  function writeWay(way: CheckedWay) {
    if (way.change == 'all-filters') {
      return words.withoutFilters
    }

    const filter = filters.find(function isLeftOut({ id }) {
      return id == way.filterId
    })

    if (filter != null) {
      return words.withoutFilter(filter.label)
    }

    if (way.change == 'word') {
      return words.onlyWords(way.question.text)
    }

    return `“${way.question.text}”`
  }

  let shownWays = null

  if (ways != null) {
    shownWays = ways.map(function describeWay(way) {
      return {
        key: `${way.question.text} ${way.question.filterIds.join(' ')}`,
        title: writeWay(way),
        value: words.results(way.resultCount),
        onPress() {
          onTakeWay(way)
        },
      }
    })
  }

  let askButton = null

  if (onAsk != null) {
    askButton = {
      label: words.ask,
      onPress() {
        onAsk(question.text)
      },
    }
  }

  return {
    words,
    hasResults,
    title: words.noResults(question.text),
    ways: shownWays,
    askButton,
  }
}
