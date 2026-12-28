import { useState } from 'react'

// Whether somebody types here now, for a frame that shows it around the field.
export function useFieldFocus() {
  const [isFocused, setIsFocused] = useState(false)

  function enterField() {
    setIsFocused(true)
  }

  function leaveField() {
    setIsFocused(false)
  }

  return { isFocused, enterField, leaveField }
}
