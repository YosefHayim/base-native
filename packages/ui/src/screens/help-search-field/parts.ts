// The workings of the help search field: the cursor and the cross that empties it.
import { useRef, useState } from 'react'
import type { TextInputInstance } from 'react-native'

export function useHelpSearchField(onType: (typed: string) => void) {
  const field = useRef<TextInputInstance>(null)
  const [isFocused, setIsFocused] = useState(false)

  return {
    field,
    isFocused,
    enter() {
      setIsFocused(true)
    },
    leave() {
      setIsFocused(false)
    },
    clearSearch() {
      onType('')
      field.current?.focus()
    },
  }
}
