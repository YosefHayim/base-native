// How a filter bar works. How it looks is in filter-bar.tsx.
import { useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  chooseOption,
  type Filter,
  type FilterChoices,
  type FilterPhrase,
  joinLabels,
  listFiltersToAdd,
  listPhrases,
  removeFilter,
  removeOptionalFilters,
} from './filter-bar-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    filterBar: FilterBarWords
  }
}

interface FilterBarWords {
  addFilter: string
  remove: string
  clear: string
  or: (earlier: string, last: string) => string
}

const englishWords = {
  addFilter: 'Add a filter',
  remove: 'Remove',
  clear: 'Clear',
  // Between the last two choices, such as "Travel or Food".
  or(earlier: string, last: string) {
    return `${earlier} or ${last}`
  },
}

export interface FilterBarProps {
  // What the sentence is about, such as "Expenses".
  subject: string
  filters: readonly Filter[]
  value?: FilterChoices
  defaultValue?: FilterChoices
  onValueChange?: (choices: FilterChoices) => void
  // What is left, such as "3 expenses". A screen reader says every change.
  summary?: string
  words?: SomeWords<FilterBarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PhraseState {
  phrase: FilterPhrase
  writeOr: (earlier: string, last: string) => string
  onChoose: (filter: Filter, pressedValue: string) => void
}

const NOTHING_CHOSEN: FilterChoices = {}

// The sentence as it stands, and what each press does to it.
export function useFilterSentence({
  filters,
  value,
  defaultValue = NOTHING_CHOSEN,
  onValueChange,
  words: passedWords,
}: FilterBarProps) {
  const words = useWords('filterBar', englishWords, passedWords)
  const [choices, changeChoices] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [changedFilterId, setChangedFilterId] = useState('')

  const phrases = listPhrases(filters, choices)
  const filtersToAdd = listFiltersToAdd(filters, choices)

  const removablePhrases = phrases.filter(function isRemovable(phrase) {
    return phrase.filter.required != true
  })
  // One phrase is removed in its own list.
  const canClear = removablePhrases.length > 1

  function choose(filter: Filter, pressedValue: string) {
    setChangedFilterId(filter.id)
    changeChoices(chooseOption(choices, filter, pressedValue))
  }

  function remove(filterId: string) {
    changeChoices(removeFilter(choices, filterId))
  }

  function clear() {
    changeChoices(removeOptionalFilters(filters, choices))
  }

  return {
    words,
    choices,
    changedFilterId,
    phrases,
    filtersToAdd,
    canClear,
    choose,
    remove,
    clear,
  }
}

// One phrase of the sentence, and whether its list is open.
export function useFilterPhrase({ phrase, writeOr, onChoose }: PhraseState) {
  const [isOpen, setIsOpen] = useState(false)
  const { filter, chosenLabels } = phrase
  const chosenWords = joinLabels(chosenLabels, writeOr)

  function chooseValue(pressedValue: string) {
    onChoose(filter, pressedValue)

    if (filter.multiple != true) {
      setIsOpen(false)
    }
  }

  return { isOpen, setIsOpen, filter, chosenWords, chooseValue }
}
