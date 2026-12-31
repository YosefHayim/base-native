import { createContext, type RefObject } from 'react'
import type { ViewInstance } from 'react-native'

export interface MenuOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
export const SharedMenuOpen = createContext<MenuOpen | null>(null)
