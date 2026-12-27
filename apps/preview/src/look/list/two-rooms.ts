import type { PieceShownMessage } from './room-messages'
import type { SignName } from './signs'

// The card has two rooms. The reader sees the one in front. The next component
// gets ready in the other one and only then comes to the front, so the card is
// never empty.
export type RoomSide = 'first' | 'second'

export interface RoomAsk {
  askNumber: number
  name: SignName
}

interface Room {
  ask: RoomAsk | null
  // The answer: the component is drawn and has this size.
  shown: PieceShownMessage | null
}

export interface TwoRooms {
  first: Room
  second: Room
  front: RoomSide | null
  // The new component fades in over the one before, which stays whole.
  isFading: boolean
  pointedName: SignName | null
  askCount: number
}

export type RoomsNews =
  | { kind: 'pointed'; name: SignName }
  | { kind: 'shown'; side: RoomSide; piece: PieceShownMessage }
  | { kind: 'faded' }
  | { kind: 'left' }

const emptyRoom: Room = { ask: null, shown: null }

export const emptyRooms: TwoRooms = {
  first: emptyRoom,
  second: emptyRoom,
  front: null,
  isFading: false,
  pointedName: null,
  askCount: 0,
}

export function followNews(rooms: TwoRooms, news: RoomsNews): TwoRooms {
  switch (news.kind) {
    case 'pointed':
      return askForPointedPiece({ ...rooms, pointedName: news.name })

    case 'shown':
      return bringToFront(keepAnswer(rooms, news.side, news.piece))

    case 'faded': {
      const restedRooms = {
        ...rooms,
        isFading: false,
        [readBackSide(rooms)]: emptyRoom,
      }

      return askForPointedPiece(restedRooms)
    }

    case 'left':
      return { ...emptyRooms, askCount: rooms.askCount }
  }
}

export function readBackSide({ front }: TwoRooms): RoomSide {
  if (front == 'first') {
    return 'second'
  }

  return 'first'
}

function askForPointedPiece(rooms: TwoRooms): TwoRooms {
  const { front, isFading, pointedName } = rooms

  if (pointedName == null || isFading) {
    return rooms
  }

  if (front != null && rooms[front].ask?.name == pointedName) {
    return rooms
  }

  const backSide = readBackSide(rooms)

  if (rooms[backSide].ask?.name == pointedName) {
    return bringToFront(rooms)
  }

  const askCount = rooms.askCount + 1
  const ask = { askNumber: askCount, name: pointedName }

  return { ...rooms, askCount, [backSide]: { ask, shown: null } }
}

// An answer to an older question changes nothing.
function keepAnswer(
  rooms: TwoRooms,
  side: RoomSide,
  piece: PieceShownMessage,
): TwoRooms {
  const room = rooms[side]

  if (room.ask?.askNumber != piece.askNumber) {
    return rooms
  }

  return { ...rooms, [side]: { ...room, shown: piece } }
}

function bringToFront(rooms: TwoRooms): TwoRooms {
  const backSide = readBackSide(rooms)
  const { ask, shown } = rooms[backSide]

  if (rooms.isFading || shown == null || ask?.name != rooms.pointedName) {
    return rooms
  }

  return { ...rooms, front: backSide, isFading: true }
}
