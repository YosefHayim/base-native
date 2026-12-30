import { useState } from 'react'

export type CheckboxChecked = boolean | 'indeterminate'

// The sign to draw. While the box empties, it is still the one from before.
export function useCheckboxSign(checked: CheckboxChecked) {
  const [firstChecked] = useState(checked)
  const [hasChanged, setHasChanged] = useState(false)
  const [lastSign, setLastSign] = useState(checked)

  if (checked != firstChecked && hasChanged == false) {
    setHasChanged(true)
  }

  if (checked != false && checked != lastSign) {
    setLastSign(checked)
  }

  // A box that opens ticked doesn't move.
  return { sign: lastSign, isDrawnIn: hasChanged }
}
