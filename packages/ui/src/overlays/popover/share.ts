import { createContext, type RefObject } from 'react'
import type { ViewInstance } from 'react-native'

export interface PopoverShared {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  // The panel stands at the anchor, and without one at the trigger.
  anchorRef: RefObject<ViewInstance | null>
  triggerRef: RefObject<ViewInstance | null>
  // A screen reader calls the panel like its title, and without one like the
  // button that opened it.
  titleId: string
  triggerId: string
  hasTitle: boolean
  tellHasTitle: (hasTitle: boolean) => void
}

export const SharedPopover = createContext<PopoverShared | null>(null)
