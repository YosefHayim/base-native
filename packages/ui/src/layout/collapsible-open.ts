import { createContext } from 'react'

export interface CollapsibleOpen {
  isOpen: boolean
  isDisabled: boolean
  changeOpen: (nextOpen: boolean) => void
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
export const SharedCollapsibleOpen = createContext<CollapsibleOpen | null>(null)
