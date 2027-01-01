import {
  PHONE_SCREEN,
  PIECE_ROOM,
  type PieceShownMessage,
} from './room-messages'

export interface CardSize {
  width: number
  height: number
  // The component is drawn at its real size and then made smaller.
  scale: number
}

export interface CardRoom {
  width: number
  height: number
}

interface CardContent {
  isInPhone: boolean
  piece: PieceShownMessage | null
  room: CardRoom
}

const WIDEST_CARD = 340
const NARROWEST_CARD = 180
const TALLEST_CARD = 520
const LARGEST_PHONE_SCALE = 0.5
const AROUND_PHONE = { x: 34, y: 30 }
const HEIGHT_OF_SIGN_CARD = 240

const LIST_TO_CARD = 12
const CARD_TO_EXAMPLE = 16

interface FreePlace {
  listEnd: number
  windowWidth: number
  // Where the drawn devices or the component on the stage begin, if any of
  // them is in the window.
  exampleStart: number | null
}

// The card stands between the list and the example, and covers neither. Null
// when there is no room for it.
export function measureCardWidth(place: FreePlace): number | null {
  const { listEnd, windowWidth, exampleStart } = place
  const cardStart = listEnd + LIST_TO_CARD
  const freeEnd = exampleStart ?? windowWidth
  const freeWidth = freeEnd - CARD_TO_EXAMPLE - cardStart

  if (freeWidth < NARROWEST_CARD) {
    return null
  }

  return Math.min(WIDEST_CARD, freeWidth)
}

export function fitCard({ isInPhone, piece, room }: CardContent): CardSize {
  if (isInPhone) {
    return fitPhone(room)
  }

  // Before the first component there is only its sign.
  if (piece == null) {
    return { width: room.width, height: HEIGHT_OF_SIGN_CARD, scale: 1 }
  }

  const pieceHeight = Math.min(piece.height, PIECE_ROOM.height)
  const tallest = Math.min(TALLEST_CARD, room.height)
  const scale = Math.min(room.width / PIECE_ROOM.width, tallest / pieceHeight)

  return {
    width: Math.round(PIECE_ROOM.width * scale),
    height: Math.round(pieceHeight * scale),
    scale,
  }
}

function fitPhone(room: CardRoom): CardSize {
  const scale = Math.min(
    LARGEST_PHONE_SCALE,
    (room.height - AROUND_PHONE.y * 2) / PHONE_SCREEN.height,
    (room.width - AROUND_PHONE.x * 2) / PHONE_SCREEN.width,
  )

  return {
    width: Math.round(PHONE_SCREEN.width * scale) + AROUND_PHONE.x * 2,
    height: Math.round(PHONE_SCREEN.height * scale) + AROUND_PHONE.y * 2,
    scale,
  }
}
