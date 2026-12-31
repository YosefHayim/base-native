import { keepBetween } from '../../device/keep-between'

export interface ScratchPoint {
  x: number
  y: number
}

export interface ScratchCardSize {
  width: number
  height: number
}

interface ScratchLine {
  from: ScratchPoint
  to: ScratchPoint
  cardSize: ScratchCardSize
  coinWidth: number
}

const COLUMN_COUNT = 24
const ROW_COUNT = 12
const CELL_COUNT = COLUMN_COUNT * ROW_COUNT

// Where the middle of each cell lies, as a share of the card.
const CELL_MIDDLES = Array.from({ length: CELL_COUNT }).map(
  function placeCell(_emptyPlace, cellNumber): ScratchPoint {
    const column = cellNumber % COLUMN_COUNT
    const row = Math.floor(cellNumber / COLUMN_COUNT)

    return { x: (column + 0.5) / COLUMN_COUNT, y: (row + 0.5) / ROW_COUNT }
  },
)

// A cell counts as scratched once the coin has passed over its middle.
export function findScratchedCells({
  from,
  to,
  cardSize,
  coinWidth,
}: ScratchLine): number[] {
  const scratchedCells: number[] = []

  for (const [cellNumber, cellMiddle] of CELL_MIDDLES.entries()) {
    const middleOnCard = {
      x: cellMiddle.x * cardSize.width,
      y: cellMiddle.y * cardSize.height,
    }

    const distance = measureDistanceToLine(middleOnCard, from, to)

    if (distance <= coinWidth / 2) {
      scratchedCells.push(cellNumber)
    }
  }

  return scratchedCells
}

export function readScratchedShare(scratchedCellCount: number): number {
  return scratchedCellCount / CELL_COUNT
}

export function measureDistanceToLine(
  point: ScratchPoint,
  lineStart: ScratchPoint,
  lineEnd: ScratchPoint,
): number {
  const lineAcross = lineEnd.x - lineStart.x
  const lineDown = lineEnd.y - lineStart.y
  const lineLength = Math.hypot(lineAcross, lineDown)

  if (lineLength == 0) {
    return Math.hypot(point.x - lineStart.x, point.y - lineStart.y)
  }

  const pointAcross = point.x - lineStart.x
  const pointDown = point.y - lineStart.y
  const lengthAlongLine =
    (pointAcross * lineAcross + pointDown * lineDown) / lineLength
  const shareAlongLine = lengthAlongLine / lineLength
  const nearestShare = Math.min(Math.max(shareAlongLine, 0), 1)

  return Math.hypot(
    pointAcross - lineAcross * nearestShare,
    pointDown - lineDown * nearestShare,
  )
}

// A small card gets a small coin, so it still takes a few strokes.
export function pickCoinWidth(cardSize: ScratchCardSize): number {
  return keepBetween(cardSize.height * 0.24, 28, 56)
}

// The foil is one drawing of a fixed size. It lies in the middle of the card, is
// cut off at the edges, and only grows for a card that is larger than itself.
export const FOIL_SIZE: ScratchCardSize = { width: 640, height: 400 }

export function readFoilScale(cardSize: ScratchCardSize): number {
  return Math.max(
    cardSize.width / FOIL_SIZE.width,
    cardSize.height / FOIL_SIZE.height,
    1,
  )
}

export function placeOnFoil(
  pointOnCard: ScratchPoint,
  cardSize: ScratchCardSize,
): ScratchPoint {
  const foilScale = readFoilScale(cardSize)
  const fromMiddleX = pointOnCard.x - cardSize.width / 2
  const fromMiddleY = pointOnCard.y - cardSize.height / 2

  return {
    x: Math.round(FOIL_SIZE.width / 2 + fromMiddleX / foilScale),
    y: Math.round(FOIL_SIZE.height / 2 + fromMiddleY / foilScale),
  }
}
