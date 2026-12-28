import {
  clamp,
  drawLine,
  drawOval,
  mix,
  mixPoints,
  round,
  writePoint,
} from './scene-motion'
import { drawPolygon, type Point } from './spread-outlines'
import type {
  PageBoard,
  PageCut,
  PageName,
  PagePiece,
  SceneScreen,
  SceneShape,
} from './theme-scene'

// The page as a record, at one moment.
export interface PageRecord {
  middle: Point
  // 0 is the whole page, 1 a round record.
  roundness: number
  // Clockwise, in degrees. The needle plays the new theme, so after a whole turn
  // the record is new all over.
  rotation: number
  // Half turns in the air. The new theme is on the other side.
  halfTurns: number
  // How high it flies, as a share of its radius.
  flight: number
}

export const LABEL_COLOR = '#f59e0b'
export const NEEDLE_ANGLE = 62

const LINE = 1.5
const GROOVE_COLOR = '#71717a'
const DEGREES_BETWEEN_CORNERS = 3

export function findDeck({
  width,
  height,
}: Pick<SceneScreen, 'width' | 'height'>) {
  const radius = Math.min(width * 0.46, height * 0.4)

  return {
    middle: { x: width / 2, y: Math.max(height * 0.43, radius + 24) },
    radius,
  }
}

// Large enough to reach every corner of the screen.
function findWholeRadius(screen: SceneScreen): number {
  const { middle } = findDeck(screen)

  return Math.hypot(screen.width / 2, screen.height - middle.y) + 4
}

export function readRadius({ roundness }: PageRecord, screen: SceneScreen) {
  return mix(findWholeRadius(screen), findDeck(screen).radius, roundness)
}

// An angle on the record: 0 is up, and it grows clockwise.
export function placeOnRecord(
  middle: Point,
  distance: number,
  degrees: number,
): Point {
  const angle = (degrees * Math.PI) / 180

  return {
    x: middle.x + Math.sin(angle) * distance,
    y: middle.y - Math.cos(angle) * distance,
  }
}

// The page

export function layRecord(
  record: PageRecord,
  screen: SceneScreen,
): PagePiece[] {
  const { rotation, roundness, halfTurns } = record

  if (roundness == 0) {
    return [{ page: pickUpperSide(record) }]
  }

  const radius = readRadius(record, screen)
  const board = describeFlight(record, screen)
  const disc = cutDisc(record.middle, radius)

  if (halfTurns > 0) {
    const shade = 0.3 * Math.abs(Math.sin((board.lean * Math.PI) / 180))

    return [{ page: pickUpperSide(record), cut: disc, board, shade }]
  }

  const newDisc: PagePiece = { page: 'new', cut: disc, board }
  const oldDisc: PagePiece = { page: 'old', cut: disc, board }

  if (rotation <= 0) {
    return [oldDisc]
  }

  if (rotation >= 360) {
    return [newDisc]
  }

  // The smaller part lies on top, because a phone can only show a part of it.
  if (rotation <= 180) {
    const played = { start: NEEDLE_ANGLE - rotation, end: NEEDLE_ANGLE }
    const cut = cutSector(record.middle, radius, played)

    return [oldDisc, { page: 'new', cut, board }]
  }

  const notPlayed = { start: NEEDLE_ANGLE, end: NEEDLE_ANGLE + 360 - rotation }
  const cut = cutSector(record.middle, radius, notPlayed)

  return [newDisc, { page: 'old', cut, board }]
}

export function pickUpperSide({ rotation, halfTurns }: PageRecord): PageName {
  const isOnOtherSide = Math.round(halfTurns) % 2 == 1

  if (isOnOtherSide || rotation >= 360) {
    return 'new'
  }

  return 'old'
}

// Each side is upright when it is seen, so the page never stands on its head.
function describeFlight(
  { middle, rotation, halfTurns, flight }: PageRecord,
  screen: SceneScreen,
): PageBoard {
  const { radius } = findDeck(screen)
  const lean = (halfTurns - Math.round(halfTurns)) * -180

  return {
    kind: 'board',
    pin: middle,
    x: 0,
    y: -flight * radius,
    angle: rotation,
    lean,
    viewingDistance: Math.max(radius * 6, 1200),
  }
}

function cutDisc(middle: Point, radius: number): PageCut {
  const phoneCut = {
    kind: 'oval',
    middle,
    radiusAlong: radius,
    radiusAcross: radius,
    turn: 0,
  } as const

  return {
    kind: 'cut',
    outline: listArc(middle, radius, { start: 0, end: 360 }),
    phoneCut,
  }
}

interface Sector {
  start: number
  end: number
}

// A slice of the record. The largest circle in it is what a phone shows.
function cutSector(middle: Point, radius: number, sector: Sector): PageCut {
  const halfAngle = (sector.end - sector.start) / 2
  const wide = Math.sin((clamp(halfAngle, 0, 90) * Math.PI) / 180)
  const circleRadius = (radius * wide) / (1 + wide)

  return {
    kind: 'cut',
    outline: [middle, ...listArc(middle, radius, sector)],
    phoneCut: {
      kind: 'oval',
      middle: placeOnRecord(
        middle,
        radius - circleRadius,
        sector.start + halfAngle,
      ),
      radiusAlong: circleRadius,
      radiusAcross: circleRadius,
      turn: 0,
    },
  }
}

function listArc(
  middle: Point,
  radius: number,
  { start, end }: Sector,
): Point[] {
  const steps = Math.max(Math.ceil((end - start) / DEGREES_BETWEEN_CORNERS), 1)

  return [...Array(steps + 1).keys()].map(function placeCorner(step) {
    return placeOnRecord(middle, radius, mix(start, end, step / steps))
  })
}

// The drawings on the record

// Grooves, a shine and the label. They fade in while the page becomes round.
export function drawRecord(
  record: PageRecord,
  screen: SceneScreen,
): SceneShape[] {
  const strength = record.roundness ** 2

  if (strength < 0.02) {
    return []
  }

  const { middle, rotation } = record
  const radius = readRadius(record, screen)
  const labelRadius = findDeck(screen).radius * 0.17
  const board = describeFlight(record, screen)

  function drawRing(distance: number): string {
    return drawPolygon(listSeenRing(board, distance))
  }

  const grooves = GROOVES.map(function drawGroove(share) {
    return drawRing(radius * share)
  })
  const dots = [...Array(48).keys()].map(function drawDot(order) {
    const dot = placeOnRecord(middle, radius, order * 7.5 + rotation)

    return drawOval(seeOnBoard(board, dot), 1.6, 1.6)
  })
  const mark = [0.42, 0.78].map(function placeEnd(share) {
    const end = placeOnRecord(middle, labelRadius * share, rotation)

    return seeOnBoard(board, end)
  })

  const shapes: SceneShape[] = [
    ...drawShine(record, radius),
    {
      path: grooves.join(''),
      stroke: GROOVE_COLOR,
      strokeWidth: 1,
      opacity: 0.4,
    },
    { path: drawRing(radius), stroke: 'ink', strokeWidth: 9 },
    { path: dots.join(''), fill: 'page' },
    {
      path: drawRing(labelRadius),
      fill: LABEL_COLOR,
      stroke: 'ink',
      strokeWidth: LINE * 2,
    },
    { path: drawLine(mark), stroke: 'ink', strokeWidth: LINE * 3 },
    {
      path: drawRing(labelRadius * 0.14),
      fill: 'page',
      stroke: 'ink',
      strokeWidth: LINE,
    },
  ]

  return shapes.map(function fadeIn(shape) {
    return { ...shape, opacity: round((shape.opacity ?? 1) * strength) }
  })
}

const GROOVES = [0.92, 0.82, 0.72, 0.62, 0.52, 0.42, 0.32]
const DEGREES_IN_RING = 6

function listSeenRing(board: PageBoard, distance: number): Point[] {
  return [...Array(360 / DEGREES_IN_RING).keys()].map(
    function placeCorner(order) {
      const corner = placeOnRecord(board.pin, distance, order * DEGREES_IN_RING)

      return seeOnBoard(board, corner)
    },
  )
}

// Where a place of the leaning record is seen, like the browser shows the page.
function seeOnBoard(
  { pin, y, lean, viewingDistance = 0 }: PageBoard,
  place: Point,
): Point {
  const angle = (lean * Math.PI) / 180
  const down = place.y - pin.y
  const towardsEye = down * Math.sin(angle)
  const nearness = viewingDistance / (viewingDistance - towardsEye)

  return {
    x: pin.x + (place.x - pin.x) * nearness,
    y: pin.y + (y + down * Math.cos(angle)) * nearness,
  }
}

// The light of the lamp stays where it is while the record turns below it.
function drawShine(
  { middle, halfTurns, flight }: PageRecord,
  radius: number,
): SceneShape[] {
  const isLyingOnDeck = halfTurns % 1 == 0 && flight == 0

  if (isLyingOnDeck == false) {
    return []
  }

  const shine = [38, 218].map(function drawWedge(degrees) {
    const sector = { start: degrees - 11, end: degrees + 11 }

    return drawPolygon([middle, ...listArc(middle, radius * 0.97, sector)])
  })

  return [{ path: shine.join(''), fill: GROOVE_COLOR, opacity: 0.16 }]
}

// The deck around the record. It has a hole, because it lies above the pages.
export function drawDeckAround(
  record: PageRecord,
  screen: SceneScreen,
  opacity: number,
): SceneShape[] {
  if (opacity <= 0 || record.roundness == 0) {
    return []
  }

  const { x, y } = record.middle
  const radius = readRadius(record, screen)
  const right = `${round(x + radius)} ${round(y)}`
  const left = `${round(x - radius)} ${round(y)}`
  const size = `${round(radius)} ${round(radius)}`

  // The circle runs the other way round than the screen, and so it is a hole.
  const wholeScreen = `M0 0H${screen.width}V${screen.height}H0Z`
  const hole = `M${left}A${size} 0 0 0 ${right}A${size} 0 0 0 ${left}Z`

  return [{ path: `${wholeScreen}${hole}`, fill: 'fill', opacity }]
}

// The arm with the needle. Lifted, it waits beside the record.
export function drawNeedleArm(
  screen: SceneScreen,
  { lifted, seen }: { lifted: number; seen: number },
): SceneShape[] {
  if (seen < 0.02) {
    return []
  }

  const { middle, radius } = findDeck(screen)
  const size = radius / 100
  const pivot = {
    x: middle.x + radius * 0.93,
    y: middle.y - radius * 0.86 - (1 - seen) * radius * 0.5,
  }
  const needleOnRecord = placeOnRecord(middle, radius * 0.8, NEEDLE_ANGLE)
  const besideRecord = { x: pivot.x + radius * 0.03, y: pivot.y + radius * 0.6 }
  const needle = mixPoints(needleOnRecord, besideRecord, lifted)
  const elbow = mixPoints(
    { x: pivot.x + radius * 0.02, y: mix(pivot.y, needle.y, 0.55) },
    needle,
    0.25,
  )
  const arm = `M${writePoint(pivot)}Q${writePoint(elbow)} ${writePoint(needle)}`

  const shapes: SceneShape[] = [
    { path: arm, stroke: 'page', strokeWidth: 9 * size },
    { path: arm, stroke: 'ink', strokeWidth: 4 * size },
    {
      path: drawOval(pivot, 10 * size, 10 * size),
      fill: 'page',
      stroke: 'ink',
      strokeWidth: LINE * 1.6,
    },
    {
      path: drawOval(pivot, 4 * size, 4 * size),
      fill: LABEL_COLOR,
      stroke: 'ink',
      strokeWidth: LINE,
    },
    {
      path: drawOval(needle, 4.4 * size, 4.4 * size),
      fill: LABEL_COLOR,
      stroke: 'ink',
      strokeWidth: LINE * 1.4,
    },
  ]

  return shapes.map(function fadeIn(shape) {
    return { ...shape, opacity: seen }
  })
}
