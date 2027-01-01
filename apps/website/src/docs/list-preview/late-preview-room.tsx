import { createLateParts } from '@/docs/window/late-parts'
import { WakingPart } from '@/docs/window/waking-part'
import type { PreviewRoomProps, RoomPieceProps } from './preview-room'

// Every page can stand inside the preview card, and hardly any visitor loads one
// there. So the room is a script of its own. The card uses its window again and
// again, so a room that was lost is asked for until it is there.
const rooms = createLateParts<'room', PreviewRoomProps>(
  async function loadRoom() {
    const { PreviewRoom: Room } = await import('./preview-room')

    return Room
  },
)

const roomPieces = createLateParts<'piece', RoomPieceProps>(
  async function loadPiece() {
    const { RoomPiece: Piece } = await import('./preview-room')

    return Piece
  },
)

export function PreviewRoom(props: PreviewRoomProps) {
  return (
    <WakingPart
      name="room"
      partProps={props}
      parts={rooms}
      placeId="preview-room"
    />
  )
}

export function RoomPiece(props: RoomPieceProps) {
  return (
    <WakingPart
      name="piece"
      partProps={props}
      parts={roomPieces}
      placeId="piece"
    />
  )
}
