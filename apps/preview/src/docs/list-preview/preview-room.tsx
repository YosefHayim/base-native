import type { ReactNode } from 'react'

export interface PreviewRoomProps {
  children: ReactNode
}

export interface RoomPieceProps {
  // Such as "button".
  name: string
  children: ReactNode
}

// The page inside the preview card exists on the website only.
export function useIsInPreviewRoom() {
  return false
}

export function PreviewRoom({ children }: PreviewRoomProps) {
  return children
}

export function RoomPiece({ children }: RoomPieceProps) {
  return children
}
