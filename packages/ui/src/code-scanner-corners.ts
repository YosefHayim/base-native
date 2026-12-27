export interface CodePoint {
  x: number
  y: number
}

interface CodeBounds {
  origin: CodePoint
  size: { width: number; height: number }
}

// The names of expo-camera, so what onBarcodeScanned hands over fits as it is.
export interface ScannedCode {
  cornerPoints: readonly CodePoint[]
  bounds?: CodeBounds
}

interface ViewSize {
  width: number
  height: number
}

export interface ScannerFrame {
  corners: readonly CodePoint[]
  // How much of an edge one arm of a bracket covers.
  armShare: number
}

interface FrameStep {
  shown: ScannerFrame
  target: ScannerFrame
  milliseconds: number
}

const CORNER_COUNT = 4

const RESTING_SHARE = 0.6
// The words and the buttons below need more room than the space above.
const RESTING_MIDDLE = 0.35
const ROOM_AROUND_CODE = 12
const CATCH_UP_MILLISECONDS = 70
const CLOSE_ENOUGH = 0.4
const ARM_CLOSE_ENOUGH = 0.01
const LARGEST_BEND = 16
const BEND_SHARE = 0.24

export function placeRestingFrame({ width, height }: ViewSize): CodePoint[] {
  const side = Math.min(width, height) * RESTING_SHARE
  const start = (width - side) / 2
  const top = height * RESTING_MIDDLE - side / 2

  return listBoxCorners({
    origin: { x: start, y: top },
    size: { width: side, height: side },
  })
}

// Not every phone and not every kind of code comes with corners. The box around
// the code is the next best answer, and that one may be empty too.
export function readCodeCorners(code: ScannedCode): CodePoint[] | null {
  if (code.cornerPoints.length == CORNER_COUNT) {
    return sortAround(code.cornerPoints)
  }

  if (code.bounds == null) {
    return null
  }

  const { width, height } = code.bounds.size

  if (width <= 0 || height <= 0) {
    return null
  }

  return listBoxCorners(code.bounds)
}

function listBoxCorners({ origin, size }: CodeBounds): CodePoint[] {
  const end = origin.x + size.width
  const bottom = origin.y + size.height

  return [
    { x: origin.x, y: origin.y },
    { x: end, y: origin.y },
    { x: end, y: bottom },
    { x: origin.x, y: bottom },
  ]
}

// An iPhone and an Android phone list the corners in another order. Sorted
// around the middle, the lines between them never cross.
function sortAround(corners: readonly CodePoint[]): CodePoint[] {
  const middle = findMiddle(corners)

  function readAngle(corner: CodePoint) {
    return Math.atan2(corner.y - middle.y, corner.x - middle.x)
  }

  const sortedCorners = [...corners]

  sortedCorners.sort(function compareAngles(first, second) {
    return readAngle(first) - readAngle(second)
  })

  return sortedCorners
}

// Every corner of the frame goes to the nearest corner of the code, so a turned
// code never makes the frame spin.
export function matchCorners(
  corners: readonly CodePoint[],
  shown: readonly CodePoint[],
): CodePoint[] {
  let nearest = [...corners]
  let smallestDistance = Number.POSITIVE_INFINITY

  for (const firstPlace of corners.keys()) {
    const turned = [
      ...corners.slice(firstPlace),
      ...corners.slice(0, firstPlace),
    ]
    const distance = measureTotalDistance(turned, shown)

    if (distance < smallestDistance) {
      nearest = turned
      smallestDistance = distance
    }
  }

  return nearest
}

function measureTotalDistance(
  corners: readonly CodePoint[],
  shown: readonly CodePoint[],
): number {
  let total = 0

  for (const [place, corner] of corners.entries()) {
    total += measureDistance(corner, shown[place] ?? corner)
  }

  return total
}

export function makeRoomAround(corners: readonly CodePoint[]): CodePoint[] {
  const middle = findMiddle(corners)

  return corners.map(function moveAway(corner) {
    const distance = Math.max(measureDistance(corner, middle), 1)

    return pointTowards(corner, middle, -ROOM_AROUND_CODE / distance)
  })
}

// The frame closes a share of the way that is left. So it is quick at first,
// lands softly, and follows a code that keeps moving in the hand.
export function stepFrame({
  shown,
  target,
  milliseconds,
}: FrameStep): ScannerFrame {
  const share = 1 - Math.exp(-milliseconds / CATCH_UP_MILLISECONDS)
  const targetCorners = matchCorners(target.corners, shown.corners)
  const armLeft = target.armShare - shown.armShare

  const nextCorners = targetCorners.map(function moveCorner(corner, place) {
    return pointTowards(shown.corners[place] ?? corner, corner, share)
  })

  const areCornersThere = nextCorners.every(function isThere(corner, place) {
    const targetCorner = targetCorners[place] ?? corner

    return measureDistance(corner, targetCorner) < CLOSE_ENOUGH
  })

  if (areCornersThere && Math.abs(armLeft) < ARM_CLOSE_ENOUGH) {
    return target
  }

  return {
    corners: nextCorners,
    armShare: shown.armShare + armLeft * share,
  }
}

export function drawOutline(corners: readonly CodePoint[]): string {
  const outline = corners.map(function drawCorner(_corner, place) {
    return drawBend(corners, place)
  })

  return `M${outline.join('L')}Z`
}

// Half an edge for every arm makes the brackets meet: the frame is closed.
export function drawBrackets({ corners, armShare }: ScannerFrame): string {
  const brackets = corners.map(function drawBracket(_corner, place) {
    const { before, corner, after } = readNeighbours(corners, place)
    const start = pointTowards(corner, before, armShare)
    const end = pointTowards(corner, after, armShare)

    return `M${writePoint(start)}L${drawBend(corners, place)}L${writePoint(end)}`
  })

  return brackets.join('')
}

function drawBend(corners: readonly CodePoint[], place: number): string {
  const { before, corner, after } = readNeighbours(corners, place)
  const lengthBefore = Math.max(measureDistance(corner, before), 1)
  const lengthAfter = Math.max(measureDistance(corner, after), 1)
  const shortest = Math.min(lengthBefore, lengthAfter)
  const bend = Math.min(LARGEST_BEND, shortest * BEND_SHARE)
  const start = pointTowards(corner, before, bend / lengthBefore)
  const end = pointTowards(corner, after, bend / lengthAfter)

  return `${writePoint(start)}Q${writePoint(corner)} ${writePoint(end)}`
}

function readNeighbours(corners: readonly CodePoint[], place: number) {
  const corner = corners[place] ?? { x: 0, y: 0 }
  const before = corners.at(place - 1) ?? corner
  const after = corners[(place + 1) % corners.length] ?? corner

  return { before, corner, after }
}

export function findMiddle(corners: readonly CodePoint[]): CodePoint {
  let x = 0
  let y = 0

  for (const corner of corners) {
    x += corner.x / corners.length
    y += corner.y / corners.length
  }

  return { x, y }
}

function pointTowards(
  from: CodePoint,
  to: CodePoint,
  share: number,
): CodePoint {
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
  }
}

function measureDistance(from: CodePoint, to: CodePoint): number {
  return Math.hypot(to.x - from.x, to.y - from.y)
}

function writePoint({ x, y }: CodePoint): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}
