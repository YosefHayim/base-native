import type { ThemeMode } from 'touchmade/theme-toggle'

// The card asks for a component. The room is a page inside the card.
export interface ShowPieceMessage {
  kind: 'show-piece'
  // The answer carries the same number.
  askNumber: number
  name: string
  themeMode: ThemeMode
}

interface HidePieceMessage {
  kind: 'hide-piece'
}

interface RoomReadyMessage {
  kind: 'room-ready'
}

export interface PieceShownMessage {
  kind: 'piece-shown'
  askNumber: number
  width: number
  height: number
}

export type MessageToRoom = ShowPieceMessage | HidePieceMessage
export type MessageToCard = RoomReadyMessage | PieceShownMessage

// These open over a whole screen, or a menu below themselves. A card that is
// only as high as they are would cut that off.
const namesInPhone: readonly string[] = [
  'action-sheet',
  'alert-dialog',
  'profile-header',
  'combobox',
  'context-menu',
  'date-picker',
  'dialog',
  'dropdown-menu',
  'feature-tour',
  'hover-card',
  'image-viewer',
  'kanban-board',
  'keyboard-form',
  'language-picker',
  'loading-cover',
  'menubar',
  'model-selector',
  'multi-select',
  'native-select',
  'navigation-menu',
  'phone-field',
  'popover',
  'select',
  'share-sheet',
  'sheet',
  'source-peek',
  'split-button',
  'thumb-menu',
  'time-picker',
  'toast',
]

export function standsInPhone(name: string): boolean {
  return name.endsWith('-screen') || namesInPhone.includes(name)
}

export const PHONE_SCREEN = { width: 390, height: 844 }
export const PIECE_ROOM = { width: 340, height: 760 }

export const ROOM_ADDRESS = '/preview-room'

// The frame of the card has this name, on whatever page it is.
export const ROOM_NAME = 'touchmade-list-preview'
