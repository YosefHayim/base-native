import type { ThemeMode } from 'touchmade/theme-toggle'

import type { SignName } from './signs'

// The card asks for a component. The room is a page inside the card.
export interface ShowPieceMessage {
  kind: 'show-piece'
  // The answer carries the same number.
  askNumber: number
  name: SignName
  themeMode: ThemeMode
}

interface LoadPiecesMessage {
  kind: 'load-pieces'
  names: readonly SignName[]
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

export type MessageToRoom =
  ShowPieceMessage | LoadPiecesMessage | HidePieceMessage
export type MessageToCard = RoomReadyMessage | PieceShownMessage

// These stand in a small phone. Dialogs, sheets and toasts cover a whole
// screen, so they need one too.
const namesInPhone: readonly SignName[] = [
  'sign-in-screen',
  'dialog',
  'sheet',
  'toast',
  'date-picker',
]

export function standsInPhone(name: SignName): boolean {
  return namesInPhone.includes(name)
}

export const PHONE_SCREEN = { width: 390, height: 844 }
export const PIECE_ROOM = { width: 340, height: 760 }

export const ROOM_ADDRESS = '/look/list-room'
