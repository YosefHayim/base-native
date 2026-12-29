import { lazy, Suspense } from 'react'

import type { PreviewRoomProps, RoomPieceProps } from './preview-room'

// Every page can stand inside the preview card, and hardly any visitor loads one
// there. So the room is a script of its own.
const LoadedRoom = lazy(async function loadRoom() {
  const { PreviewRoom } = await import('./preview-room')

  return { default: PreviewRoom }
})

const LoadedPiece = lazy(async function loadPiece() {
  const { RoomPiece } = await import('./preview-room')

  return { default: RoomPiece }
})

export function PreviewRoom(props: PreviewRoomProps) {
  return (
    <Suspense fallback={null}>
      <LoadedRoom {...props} />
    </Suspense>
  )
}

export function RoomPiece(props: RoomPieceProps) {
  return (
    <Suspense fallback={null}>
      <LoadedPiece {...props} />
    </Suspense>
  )
}
