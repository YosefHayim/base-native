import { createContext, type RefObject, useContext } from 'react'
import type {
  TextInputChangeEvent,
  TextInputInstance,
  TextInputSelectionChangeEvent,
} from 'react-native'

import type { EditorFormat, EditorWriting } from './text-editors-changes'
import type { EditorButtonName } from './text-editors-icon'
import type { CanShowPicture } from './text-editors-pictures'

export type EditorSize = 'sm' | 'md'
export type EditorLevel = 'basic' | 'advanced'
export type EditorToolbarMode = 'static' | 'floating' | 'contextual'

export interface EditorLabels {
  heading: string
  bold: string
  italic: string
  strike: string
  bulletList: string
  orderedList: string
  quote: string
  code: string
  link: string
  image: string
  undo: string
  redo: string
  read: string
  write: string
  address: string
  addLink: string
  removeLink: string
  closeLink: string
  wrongAddress: string
}

export const ENGLISH_LABELS: EditorLabels = {
  heading: 'Heading',
  bold: 'Bold',
  italic: 'Italic',
  strike: 'Strikethrough',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  quote: 'Quote',
  code: 'Code',
  link: 'Link',
  image: 'Add a picture',
  undo: 'Undo',
  redo: 'Redo',
  read: 'Read it finished',
  write: 'Go on writing',
  address: 'Web address',
  addLink: 'Add link',
  removeLink: 'Remove link',
  closeLink: 'Close without a link',
  wrongAddress: 'Type a whole address, like example.com',
}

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

export const editorShare = createContext<EditorShare | null>(null)

export function useEditorShare(): EditorShare {
  const share = useContext(editorShare)

  if (share == null) {
    throw new Error('Text editor parts must sit inside TextEditor')
  }

  return share
}
