// The workings of the search of the settings: the words, the focus and clearing.
// How it looks is in settings-search.tsx.
import type { StyleProp, ViewStyle } from 'react-native'

import { useFieldFocus } from '../../hooks/use-field-focus'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { type SettingsWords, useSettingsWords } from '../settings-screen/words'

export interface SettingsSearchProps {
  searched: string
  words?: Partial<SettingsWords> | undefined
  onChange: (searched: string) => void
  style?: StyleProp<ViewStyle>
}

export function useSettingsSearch({
  words: passedWords,
  onChange,
}: SettingsSearchProps) {
  const words = useSettingsWords(passedWords)
  const isRightToLeft = useRightToLeft()
  const { isFocused, enterField, leaveField } = useFieldFocus()

  function clearSearch() {
    onChange('')
  }

  return {
    words,
    isRightToLeft,
    isFocused,
    enterField,
    leaveField,
    clearSearch,
  }
}
