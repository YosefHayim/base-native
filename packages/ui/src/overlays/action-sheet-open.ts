import { createContext } from 'react'

export interface ActionSheetOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  // What a screen reader calls the sheet.
  sheetTitle: string | null
  nameSheet: (title: string | null) => void
  triggerId: string
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
export const SharedActionSheetOpen = createContext<ActionSheetOpen | null>(null)
