import { PHONE_SCREEN, type PieceShownMessage } from './room-messages'

export interface CardSize {
  width: number
  height: number
  // The component is drawn at its real size and then made smaller.
  scale: number
}

interface CardContent {
  isInPhone: boolean
  piece: PieceShownMessage | null
  windowHeight: number
}

export const WINDOW_MARGIN = 16
const TALLEST_PIECE = 520
const LARGEST_PHONE_SCALE = 0.6
const AROUND_PHONE = { x: 34, y: 30 }

// Before the first component there is only its sign.
const signCard: CardSize = { width: 340, height: 280, scale: 1 }

export function fitCard(content: CardContent): CardSize {
  const { isInPhone, piece, windowHeight } = content

  if (isInPhone) {
    return fitPhone(windowHeight)
  }

  if (piece == null) {
    return signCard
  }

  const tallest = Math.min(TALLEST_PIECE, windowHeight - WINDOW_MARGIN * 2)
  const scale = Math.min(1, tallest / piece.height)

  return {
    width: Math.round(piece.width * scale),
    height: Math.round(piece.height * scale),
    scale,
  }
}

function fitPhone(windowHeight: number): CardSize {
  const roomForPhone = windowHeight - (WINDOW_MARGIN + AROUND_PHONE.y) * 2
  const scale = Math.min(
    LARGEST_PHONE_SCALE,
    roomForPhone / PHONE_SCREEN.height,
  )

  return {
    width: Math.round(PHONE_SCREEN.width * scale) + AROUND_PHONE.x * 2,
    height: Math.round(PHONE_SCREEN.height * scale) + AROUND_PHONE.y * 2,
    scale,
  }
}
