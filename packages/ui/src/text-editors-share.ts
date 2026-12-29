import { createContext, type RefObject, useContext } from 'react'
import type {
  TextInputChangeEvent,
  TextInputInstance,
  TextInputSelectionChangeEvent,
} from 'react-native'

import type { EditorFormat, EditorWriting } from './text-editors-changes'
import type { EditorButtonName } from './text-editors-icon'
import type { CanShowPicture } from './text-editors-pictures'
import type { EditorLabels } from './text-editors-words'

export type EditorSize = 'sm' | 'md'
export type EditorLevel = 'basic' | 'advanced'
export type EditorToolbarMode = 'static' | 'floating' | 'contextual'

interface EditorShare {
  labels: EditorLabels
  size: EditorSize
  level: EditorLevel
  toolbar: EditorToolbarMode
  placeholder: string | undefined
  fieldRef: RefObject<TextInputInstance | null>
  writing: EditorWriting
  placedChoice: { start: number; end: number } | null
  activeFormats: readonly EditorFormat[]
  canUndo: boolean
  canRedo: boolean
  canPickImage: boolean
  canShowPicture: CanShowPicture | undefined
  isPickingImage: boolean
  isReading: boolean
  isLinking: boolean
  onChange: (event: TextInputChangeEvent) => void
  onSelectionChange: (event: TextInputSelectionChangeEvent) => void
  onPressButton: (name: EditorButtonName) => void
  onAddLink: (address: string) => void
  onRemoveLink: () => void
  onCloseLink: () => void
  onFocusChange: (isFocused: boolean) => void
}

export const EditorShareContext = createContext<EditorShare | null>(null)

export function useEditorShare(): EditorShare {
  const share = useContext(EditorShareContext)

  if (share == null) {
    throw new Error('Text editor parts must sit inside TextEditor')
  }

  return share
}
