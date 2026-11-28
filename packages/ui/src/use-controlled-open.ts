import { useState } from 'react'

export interface ControlledOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

export function readOpenFlag(
  passedOpen: boolean | undefined,
  storedOpen: boolean,
): boolean {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

export function useControlledOpen(
  open: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange: ((nextOpen: boolean) => void) | undefined,
): ControlledOpen {
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const isOpen = readOpenFlag(open, storedOpen)

  function changeOpen(nextOpen: boolean) {
    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
  }

  return { isOpen, changeOpen }
}
