import { writeLine } from '../words-and-labels/path-text'
import { type LinePoint, limitShare } from './one-line-shapes'

// Draws the line as a broad pen does: thin along the edge of its nib, wide
// across it. Where the line goes under itself, it leaves a gap.

export interface PenStroke {
  points: readonly LinePoint[]
  // 0 for a closed line, 1 when both ends run out thin.
  openness: number
  // The bright part, as shares of the whole line.
  brightFrom: number
  brightTo: number
  side: number
}

interface InkPoint {
  x: number
  y: number
  // To the left of the pen, one unit long.
  leftX: number
  leftY: number
  width: number
  depth: number
  // The way from the start of the line.
  distance: number
  // How far it is from the next gap. Below 0 it is inside one.
  distanceToGap: number
}

// Where one short piece of the line crosses another, as shares of both pieces.
interface Crossing {
  firstPiece: number
  secondPiece: number
  firstShare: number
  secondShare: number
}

interface Gap {
  pieceUnder: number
  middle: number
  halfLength: number
}

interface InkPiece {
  start: InkPoint
  end: InkPoint
}

// 10 units for each point of the screen, when the drawing is 260 wide.
export const SHEET_SIDE = 2600

const NIB_ANGLE = -0.72
const THINNEST = 15
const WIDEST = 51
const CLEARANCE = 34
const CELL_SIDE = 110
const CELLS_IN_ROW = 512
// Two pieces this near on the line are neighbors, not a crossing.
const NEIGHBOR_PIECES = 10
// Lines closer in depth than this are just passing through each other.
const FULL_GAP_DEPTH = 0.3

export function drawLine(stroke: PenStroke) {
  const lineWeight = pickLineWeight(stroke.side)
  const ink = layInk(stroke, lineWeight)

  openGaps(ink, lineWeight)

  return { line: writeInk(ink), bright: writeBrightInk(ink, stroke) }
}

// A small drawing needs a heavier line to stay readable.
function pickLineWeight(side: number): number {
  return (260 / side) ** 0.38
}

function layInk(stroke: PenStroke, lineWeight: number): InkPoint[] {
  const ink = stroke.points.map(placeOnSheet)
  const lastIndex = ink.length - 1
  let distance = 0

  for (const [index, point] of ink.entries()) {
    const before = ink[index - 1] ?? point
    const after = ink[index + 1] ?? point
    const wayX = after.x - before.x
    const wayY = after.y - before.y
    const wayLength = Math.hypot(wayX, wayY) + 0.001

    distance += Math.hypot(point.x - before.x, point.y - before.y)
    point.distance = distance
    point.leftX = -wayY / wayLength
    point.leftY = wayX / wayLength

    const acrossNib =
      (wayY * Math.cos(NIB_ANGLE) - wayX * Math.sin(NIB_ANGLE)) / wayLength
    const nibWidth = THINNEST + (WIDEST - THINNEST) * acrossNib * acrossNib

    const along = index / lastIndex
    const distanceFromEnd = Math.min(along, 1 - along) + 0.004
    const endWidth = Math.sqrt(limitShare(distanceFromEnd * 14))
    const taper = 1 - stroke.openness * (1 - endWidth) * 0.85

    point.width = nibWidth * lineWeight * taper
  }

  return ink
}

function placeOnSheet(point: LinePoint): InkPoint {
  return {
    x: ((point.x + 1) * SHEET_SIDE) / 2,
    y: ((point.y + 1) * SHEET_SIDE) / 2,
    leftX: 0,
    leftY: 0,
    width: 0,
    depth: point.depth,
    distance: 0,
    distanceToGap: Number.POSITIVE_INFINITY,
  }
}

function openGaps(ink: InkPoint[], lineWeight: number) {
  const hasDepth = ink.some(function isOverOrUnder(point) {
    return point.depth != 0
  })

  if (hasDepth == false) {
    return
  }

  for (const crossing of findCrossings(ink)) {
    const gap = describeGap(ink, crossing, lineWeight)

    if (gap != null) {
      openGap(ink, gap)
    }
  }
}

// Only pieces in neighboring cells of a grid can touch, so only those are
// compared.
function findCrossings(ink: readonly InkPoint[]): Crossing[] {
  const crossings: Crossing[] = []
  const piecesByCell = new Map<number, number[]>()

  for (const [piece, start] of ink.entries()) {
    const column = Math.floor(start.x / CELL_SIDE)
    const row = Math.floor(start.y / CELL_SIDE)

    for (const cell of listNearCells(column, row)) {
      const piecesInCell = piecesByCell.get(cell)

      if (piecesInCell == null) {
        continue
      }

      for (const earlierPiece of piecesInCell) {
        if (piece - earlierPiece < NEIGHBOR_PIECES) {
          break
        }

        const crossing = findCrossing(ink, earlierPiece, piece)

        if (crossing != null) {
          crossings.push(crossing)
        }
      }
    }

    const ownCell = row * CELLS_IN_ROW + column
    const piecesHere = piecesByCell.get(ownCell) ?? []

    piecesHere.push(piece)
    piecesByCell.set(ownCell, piecesHere)
  }

  return crossings
}

function listNearCells(column: number, row: number): number[] {
  const cell = row * CELLS_IN_ROW + column

  return [
    cell - CELLS_IN_ROW - 1,
    cell - CELLS_IN_ROW,
    cell - CELLS_IN_ROW + 1,
    cell - 1,
    cell,
    cell + 1,
    cell + CELLS_IN_ROW - 1,
    cell + CELLS_IN_ROW,
    cell + CELLS_IN_ROW + 1,
  ]
}

function findCrossing(
  ink: readonly InkPoint[],
  firstPiece: number,
  secondPiece: number,
): Crossing | null {
  const firstStart = ink[firstPiece]
  const firstEnd = ink[firstPiece + 1]
  const secondStart = ink[secondPiece]
  const secondEnd = ink[secondPiece + 1]

  if (
    firstStart == null ||
    firstEnd == null ||
    secondStart == null ||
    secondEnd == null
  ) {
    return null
  }

  const firstWayX = firstEnd.x - firstStart.x
  const firstWayY = firstEnd.y - firstStart.y
  const secondWayX = secondEnd.x - secondStart.x
  const secondWayY = secondEnd.y - secondStart.y
  const turn = firstWayX * secondWayY - firstWayY * secondWayX

  // They run side by side.
  if (Math.abs(turn) < 0.01) {
    return null
  }

  const betweenX = secondStart.x - firstStart.x
  const betweenY = secondStart.y - firstStart.y
  const firstShare = (betweenX * secondWayY - betweenY * secondWayX) / turn
  const secondShare = (betweenX * firstWayY - betweenY * firstWayX) / turn

  if (isOnPiece(firstShare) && isOnPiece(secondShare)) {
    return { firstPiece, secondPiece, firstShare, secondShare }
  }

  return null
}

function readPiece(ink: readonly InkPoint[], piece: number): InkPiece | null {
  const start = ink[piece]
  const end = ink[piece + 1]

  if (start == null || end == null) {
    return null
  }

  return { start, end }
}

function isOnPiece(share: number): boolean {
  return share >= 0 && share < 1
}

function describeGap(
  ink: readonly InkPoint[],
  crossing: Crossing,
  lineWeight: number,
): Gap | null {
  const first = readPiece(ink, crossing.firstPiece)
  const second = readPiece(ink, crossing.secondPiece)

  if (first == null || second == null) {
    return null
  }

  let over = first
  let under = second
  let pieceUnder = crossing.secondPiece
  let shareUnder = crossing.secondShare

  if (second.start.depth > first.start.depth) {
    over = second
    under = first
    pieceUnder = crossing.firstPiece
    shareUnder = crossing.firstShare
  }

  const steepness = Math.abs(
    over.start.leftX * under.start.leftY - over.start.leftY * under.start.leftX,
  )
  // Lines that run side by side only touch, so neither one goes under.
  const crossingShare = limitShare((steepness - 0.1) * 6)
  const depthBetween = over.start.depth - under.start.depth
  const depthShare = limitShare(depthBetween / FULL_GAP_DEPTH)
  const fullLength = over.start.width / 2 + CLEARANCE * lineWeight
  const underWay = under.end.distance - under.start.distance

  return {
    pieceUnder,
    middle: under.start.distance + underWay * shareUnder,
    halfLength:
      (fullLength * depthShare * crossingShare) / Math.max(steepness, 0.42),
  }
}

// Goes from the crossing to both sides until it is out of the gap.
function openGap(ink: InkPoint[], { pieceUnder, middle, halfLength }: Gap) {
  const steps = [
    { index: pieceUnder, direction: -1 },
    { index: pieceUnder + 1, direction: 1 },
  ]

  for (const { index: firstIndex, direction } of steps) {
    let index = firstIndex
    let point = ink[index]

    while (point != null) {
      const distanceToGap = Math.abs(point.distance - middle) - halfLength

      point.distanceToGap = Math.min(point.distanceToGap, distanceToGap)

      if (distanceToGap > CELL_SIDE) {
        break
      }

      index += direction
      point = ink[index]
    }
  }
}

function writeBrightInk(ink: readonly InkPoint[], stroke: PenStroke): string {
  const lastIndex = ink.length - 1
  const firstBright = Math.max(0, Math.ceil(stroke.brightFrom * lastIndex))
  const lastBright = Math.floor(stroke.brightTo * lastIndex)

  if (lastBright <= firstBright) {
    return ''
  }

  const brightText = writeInk(ink.slice(firstBright, lastBright + 1))

  // On a closed line the bright part runs over the end into the start.
  if (stroke.openness < 0.02 && lastBright > lastIndex) {
    const nextBrightInk = ink.slice(0, lastBright - lastIndex + 1)

    return brightText + writeInk(nextBrightInk)
  }

  return brightText
}

function writeInk(ink: readonly InkPoint[]): string {
  let text = ''
  let stretch: InkPoint[] = []
  let before: InkPoint | null = null

  for (const point of ink) {
    const wasVisible = before != null && before.distanceToGap > 0
    const isVisible = point.distanceToGap > 0

    if (before != null && wasVisible != isVisible) {
      stretch.push(cutBetween(before, point))
    }

    if (isVisible) {
      stretch.push(point)
    } else if (wasVisible) {
      text += writeStretch(stretch)
      stretch = []
    }

    before = point
  }

  return text + writeStretch(stretch)
}

// The exact place where the line goes under, between two points.
function cutBetween(before: InkPoint, after: InkPoint): InkPoint {
  const share =
    before.distanceToGap / (before.distanceToGap - after.distanceToGap)

  if (Number.isFinite(share) == false) {
    return before
  }

  return {
    ...before,
    x: before.x + (after.x - before.x) * share,
    y: before.y + (after.y - before.y) * share,
  }
}

// Goes along the left edge of the stretch and comes back along the right one.
function writeStretch(stretch: readonly InkPoint[]): string {
  const leftEdge = stretch.map(function toLeftEdge(point) {
    return {
      x: point.x + (point.leftX * point.width) / 2,
      y: point.y + (point.leftY * point.width) / 2,
    }
  })

  const rightEdge = stretch.map(function toRightEdge(point) {
    return {
      x: point.x - (point.leftX * point.width) / 2,
      y: point.y - (point.leftY * point.width) / 2,
    }
  })

  const outline = writeLine([...leftEdge, ...rightEdge.reverse()])

  if (outline == '') {
    return ''
  }

  return `${outline}z`
}
