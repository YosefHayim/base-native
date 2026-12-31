import { createContext, useContext } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { useSheetMovement } from './movement'

interface SharedSheet {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerEntrance: EntrancePreset | undefined
  panelStyle: StyleProp<ViewStyle>
}

interface SharedSheetPanel {
  dragHandlers: ReturnType<typeof useSheetMovement>['dragHandlers']
  hasCloseButton: boolean
  hasBody: boolean
  isKeyboardUp: boolean
  // The room under the last part, for the home indicator.
  bodyInset: number
  // A part tells the panel that it is there, and null once it is gone.
  nameSheet: (title: string | null) => void
  tellHasBody: (hasBody: boolean) => void
  tellHasFooter: (hasFooter: boolean) => void
  tellFooterHeight: (footerHeight: number) => void
}

export const SharedSheetContext = createContext<SharedSheet | null>(null)
export const SharedSheetPanelContext = createContext<SharedSheetPanel | null>(
  null,
)

// A missing parent is a bug, so the parts throw instead of guessing a flag.
export function useSheet(): SharedSheet {
  const sheet = useContext(SharedSheetContext)

  if (sheet == null) {
    throw new Error('Sheet parts must sit inside Sheet')
  }

  return sheet
}

export function useSheetPanel(): SharedSheetPanel {
  const panel = useContext(SharedSheetPanelContext)

  if (panel == null) {
    throw new Error('This sheet part must sit inside SheetContent')
  }

  return panel
}
