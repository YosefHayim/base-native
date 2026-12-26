// The paper is worked out as if it tears downward: `along` runs down the dots,
// `across` runs away from them. Only the last step places it on the screen.
export interface PaperPoint {
  across: number
  along: number
}

export interface PaperSize {
  // From the dots to the outer side.
  width: number
  // The whole side with the dots.
  length: number
}

export interface PaperPlace extends PaperSize {
  isSideBySide: boolean
  // The dots are on the right or the bottom of this piece.
  areDotsAtTheEnd: boolean
  isTornFromTheEnd: boolean
}

export interface Tear {
  tornTo: number
  radians: number
}

interface OutlineRequest extends PaperSize {
  corner: number
  tornTo: number
  // Where one piece keeps a fibre, the other one misses it.
  keepsFibres: boolean
}

interface TearRequest {
  progress: number
  length: number
}

interface PullMove {
  movedRight: number
  movedDown: number
  isSideBySide: boolean
  isRightToLeft: boolean
}

interface Arc {
  middle: PaperPoint
  radius: number
  fromDegrees: number
  toDegrees: number
}

export const NOTCH_RADIUS = 9

const HOLE_RADIUS = 1.5
const HOLE_DISTANCE = 7
const BEND_WIDTH = 34
const MOST_RADIANS = 0.26
const MOST_OPENING = 40
const TEAR_DISTANCE = 104
const EDGE_STEP = 0.75
const LINE_STEP = 6
const ARC_STEPS = 10
// A wide capital and the space after it, for a letter of size 1.
const STAMP_LETTER_WIDTH = 0.86

export function listHoles(length: number): number[] {
  const dottedLength = length - NOTCH_RADIUS * 2
  const holeCount = Math.max(1, Math.round(dottedLength / HOLE_DISTANCE))
  const gap = dottedLength / holeCount
  const holes: number[] = []

  while (holes.length < holeCount) {
    holes.push(NOTCH_RADIUS + gap * (holes.length + 0.5))
  }

  return holes
}

// How far the finger moved away from the ticket, or along the dots.
export function readPull({
  movedRight,
  movedDown,
  isSideBySide,
  isRightToLeft,
}: PullMove): PaperPoint {
  if (isSideBySide == false) {
    return { across: movedDown, along: movedRight }
  }

  if (isRightToLeft) {
    return { across: -movedRight, along: movedDown }
  }

  return { across: movedRight, along: movedDown }
}

export function readPullProgress(pull: PaperPoint): number {
  const movedAway = Math.max(pull.across, 0)
  const distance = Math.hypot(movedAway, pull.along)

  return Math.min(distance / TEAR_DISTANCE, 1)
}

// The tear jumps from hole to hole, while the stub turns without steps.
export function readTear({ progress, length }: TearRequest): Tear {
  const holes = listHoles(length)
  const tornHoleCount = Math.floor(progress * holes.length)
  const mostRadians = Math.min(MOST_RADIANS, MOST_OPENING / length)
  const radians = progress * mostRadians

  if (tornHoleCount == holes.length) {
    return { tornTo: length, radians }
  }

  const tornHoles = holes.slice(0, tornHoleCount)

  return { tornTo: Math.max(NOTCH_RADIUS, ...tornHoles), radians }
}

// Starts where the tear stops, goes around the outside and ends at the last
// hole. What is still attached has no edge.
export function listOutline({
  width,
  length,
  corner,
  tornTo,
  keepsFibres,
}: OutlineRequest): PaperPoint[] {
  const startNotch = listArc({
    middle: { across: 0, along: 0 },
    radius: NOTCH_RADIUS,
    fromDegrees: 90,
    toDegrees: 0,
  })

  const startCorner = listArc({
    middle: { across: width - corner, along: corner },
    radius: corner,
    fromDegrees: -90,
    toDegrees: 0,
  })

  const endCorner = listArc({
    middle: { across: width - corner, along: length - corner },
    radius: corner,
    fromDegrees: 0,
    toDegrees: 90,
  })

  const endNotch = listArc({
    middle: { across: 0, along: length },
    radius: NOTCH_RADIUS,
    fromDegrees: 0,
    toDegrees: -90,
  })

  const startSide = listLine(
    { across: NOTCH_RADIUS, along: 0 },
    { across: width - corner, along: 0 },
  )

  const endSide = listLine(
    { across: width - corner, along: length },
    { across: NOTCH_RADIUS, along: length },
  )

  return [
    ...listTornEdge({ length, tornTo, keepsFibres }),
    ...startNotch,
    ...startSide,
    ...startCorner,
    ...endCorner,
    ...endSide,
    ...endNotch,
  ]
}

interface TornEdgeRequest {
  length: number
  tornTo: number
  keepsFibres: boolean
}

function listTornEdge({ length, tornTo, keepsFibres }: TornEdgeRequest) {
  const holes = listHoles(length)
  const tornEdge: PaperPoint[] = []
  let along = Math.min(tornTo, length - NOTCH_RADIUS)

  function readEdgeDepth(place: number): number {
    const nearestHole = holes.find(function isInHole(hole) {
      return Math.abs(hole - place) < HOLE_RADIUS
    })

    if (nearestHole != null) {
      const distance = nearestHole - place

      return Math.sqrt(HOLE_RADIUS * HOLE_RADIUS - distance * distance)
    }

    if (keepsFibres) {
      return -readFibre(place)
    }

    return readFibre(place)
  }

  while (along > NOTCH_RADIUS) {
    tornEdge.push({ along, across: readEdgeDepth(along) })
    along -= EDGE_STEP
  }

  return tornEdge
}

// Two waves that never fall together look like fibres, and stay the same on
// every drawing.
function readFibre(place: number): number {
  return Math.sin(place * 1.7) * 0.5 + Math.sin(place * 4.3) * 0.45
}

function listArc({ middle, radius, fromDegrees, toDegrees }: Arc) {
  return listShares(ARC_STEPS).map(function toArcPoint(share): PaperPoint {
    const degrees = fromDegrees + (toDegrees - fromDegrees) * share
    const radians = (degrees * Math.PI) / 180

    return {
      across: middle.across + Math.cos(radians) * radius,
      along: middle.along + Math.sin(radians) * radius,
    }
  })
}

// Many points on a straight side, so the paper can bend there.
function listLine(from: PaperPoint, to: PaperPoint) {
  const across = to.across - from.across
  const along = to.along - from.along
  const stepCount = Math.max(
    1,
    Math.ceil(Math.hypot(across, along) / LINE_STEP),
  )

  return listShares(stepCount).map(function toLinePoint(share): PaperPoint {
    return {
      across: from.across + across * share,
      along: from.along + along * share,
    }
  })
}

function listShares(stepCount: number): number[] {
  const shares: number[] = []

  while (shares.length <= stepCount) {
    shares.push(shares.length / stepCount)
  }

  return shares
}

// The stub turns around the end of the tear. Beside the dots that still hold,
// the paper bends into that turn.
export function bendPoint(point: PaperPoint, tear: Tear): PaperPoint {
  if (point.along <= tear.tornTo) {
    return turnPoint(point, tear)
  }

  const distanceShare = Math.min(Math.max(point.across / BEND_WIDTH, 0), 1)
  const softShare = distanceShare * distanceShare * (3 - 2 * distanceShare)

  return turnPoint(point, {
    tornTo: tear.tornTo,
    radians: tear.radians * softShare,
  })
}

export function turnPoint(point: PaperPoint, tear: Tear): PaperPoint {
  const { across } = point
  const along = point.along - tear.tornTo
  const cosine = Math.cos(tear.radians)
  const sine = Math.sin(tear.radians)

  return {
    across: across * cosine - along * sine,
    along: tear.tornTo + across * sine + along * cosine,
  }
}

// The part of the stub that bends: a wedge that opens from the end of the tear.
export function listBend({ width, length }: PaperSize, tear: Tear) {
  const wedge = [
    { across: 0, along: tear.tornTo },
    ...listArc({
      middle: { across: 0, along: length },
      radius: NOTCH_RADIUS,
      fromDegrees: -90,
      toDegrees: 0,
    }),
    ...listLine(
      { across: NOTCH_RADIUS, along: length },
      { across: Math.min(BEND_WIDTH, width), along: length },
    ),
  ]

  return wedge.map(function bend(point) {
    return bendPoint(point, tear)
  })
}

// Where the shade of the bend ends: straight across the wedge, on its long side.
export function readShadeEnd(size: PaperSize, tear: Tear): PaperPoint {
  const flatWidth = Math.min(BEND_WIDTH, size.width)
  const corner = bendPoint({ across: flatWidth, along: size.length }, tear)
  const sideAlong = corner.along - tear.tornTo
  const sideLength = Math.hypot(corner.across, sideAlong)
  const attachedLength = size.length - tear.tornTo
  const share = (attachedLength * sideAlong) / (sideLength * sideLength)

  return {
    across: corner.across * share,
    along: tear.tornTo + sideAlong * share,
  }
}

export function placeOnScreen(point: PaperPoint, place: PaperPlace) {
  let { across, along } = point

  if (place.areDotsAtTheEnd) {
    across = place.width - across
  }

  if (place.isTornFromTheEnd) {
    along = place.length - along
  }

  if (place.isSideBySide) {
    return { x: across, y: along }
  }

  return { x: along, y: across }
}

// The stamp may take a new line between words, so its longest word decides.
export function pickStampFontSize(label: string, room: number): number {
  const wordLengths = label.split(' ').map(function countLetters(word) {
    return word.length
  })
  const longestWordLength = Math.max(1, ...wordLengths)
  const fittingSize = room / (longestWordLength * STAMP_LETTER_WIDTH)

  return Math.min(Math.max(fittingSize, 8), 16)
}

// Every mirroring turns the other way around.
export function readTurnDegrees(radians: number, place: PaperPlace): number {
  let degrees = (radians * 180) / Math.PI

  if (place.areDotsAtTheEnd) {
    degrees = -degrees
  }

  if (place.isTornFromTheEnd) {
    degrees = -degrees
  }

  if (place.isSideBySide == false) {
    degrees = -degrees
  }

  return degrees
}

export function writePath(points: PaperPoint[], place: PaperPlace): string {
  const steps = points.map(function writePoint(point) {
    const { x, y } = placeOnScreen(point, place)

    return `${x.toFixed(2)} ${y.toFixed(2)}`
  })

  return `M${steps.join('L')}`
}

export function writeHoles(place: PaperPlace, tornTo: number): string {
  const holesLeft = listHoles(place.length).filter(function isLeft(hole) {
    return hole > tornTo
  })

  const dots = holesLeft.map(function writeDot(hole) {
    const { x, y } = placeOnScreen({ across: 0, along: hole }, place)

    return `M${x.toFixed(2)} ${y.toFixed(2)}h0.01`
  })

  return dots.join('')
}
