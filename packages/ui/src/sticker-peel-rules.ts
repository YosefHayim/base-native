export type StickerPlace =
  | 'topLeft'
  | 'top'
  | 'topRight'
  | 'left'
  | 'middle'
  | 'right'
  | 'bottomLeft'
  | 'bottom'
  | 'bottomRight'

export interface PlacedSticker {
  id: string
  x: number
  y: number
  angle: number
}

export interface Point {
  x: number
  y: number
}

export interface Frame extends Point {
  width: number
  height: number
}

interface FoldRequest {
  direction: Point
  lifted: number
  cornerRadius: number
}

interface PlaceSpot extends Point {
  place: StickerPlace
}

interface LandingRequest {
  center: Point
  target: Frame
  size: number
}

// A picture isn't mirrored in a right-to-left language, so left stays left.
export const PLACE_SPOTS: readonly PlaceSpot[] = [
  { place: 'topLeft', x: 0.18, y: 0.18 },
  { place: 'top', x: 0.5, y: 0.18 },
  { place: 'topRight', x: 0.82, y: 0.18 },
  { place: 'left', x: 0.18, y: 0.5 },
  { place: 'middle', x: 0.5, y: 0.5 },
  { place: 'right', x: 0.82, y: 0.5 },
  { place: 'bottomLeft', x: 0.18, y: 0.82 },
  { place: 'bottom', x: 0.5, y: 0.82 },
  { place: 'bottomRight', x: 0.82, y: 0.82 },
]

const MIDDLE_SPOT: PlaceSpot = { place: 'middle', x: 0.5, y: 0.5 }
const EVERY_PLACE = PLACE_SPOTS.map(function readPlace({ place }) {
  return place
})
const TAKEN_WITHIN = 0.1

const RESTING_ANGLES = [-6, 5, -3, 7, -8, 3]
const LEAN_PER_POINT = 0.05
const MOST_LEAN = 9
const MOST_ANGLE = 24
const LIFT_PER_PULL = 0.46
const FREE_PULL = 0.95

export function measureLength({ x, y }: Point): number {
  return Math.sqrt(x * x + y * y)
}

// How much of the sticker has left the sheet, as a share of its side. It stays a
// little behind the finger, as glue does.
export function readLifted(pull: Point, size: number): number {
  const pulledSides = measureLength(pull) / size
  const boundPull = Math.min(pulledSides, FREE_PULL)

  return boundPull * LIFT_PER_PULL
}

export function isPulledFree(pull: Point, size: number): boolean {
  return measureLength(pull) >= size * FREE_PULL
}

// Where the fold crosses the sticker and which way the lifted part falls, in
// shares of the side. The edge that faces away from the finger comes up first.
export function readFold({ direction, lifted, cornerRadius }: FoldRequest) {
  const straightHalf = 0.5 - cornerRadius
  const straightReach =
    straightHalf * (Math.abs(direction.x) + Math.abs(direction.y))

  const distanceFromMiddle = lifted - straightReach - cornerRadius
  const radians = Math.atan2(direction.y, direction.x)

  return {
    x: 0.5 + direction.x * distanceFromMiddle,
    y: 0.5 + direction.y * distanceFromMiddle,
    degrees: (radians * 180) / Math.PI,
  }
}

export function turnPoint({ x, y }: Point, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180
  const cosine = Math.cos(radians)
  const sine = Math.sin(radians)

  return { x: x * cosine - y * sine, y: x * sine + y * cosine }
}

export function pickRestingAngle(order: number): number {
  return RESTING_ANGLES[order % RESTING_ANGLES.length] ?? 0
}

// Carried to the side, a sticker leans that way, and it is put on as it leans.
export function leanWhileCarried(angle: number, movedRight: number): number {
  const lean = keepBetween(movedRight * LEAN_PER_POINT, -MOST_LEAN, MOST_LEAN)

  return turnSticker(angle, lean)
}

export function turnSticker(angle: number, degrees: number): number {
  const turnedAngle = Math.round(angle + degrees)

  return keepBetween(turnedAngle, -MOST_ANGLE, MOST_ANGLE)
}

export function isOverTarget({ x, y }: Point, target: Frame): boolean {
  const isBesideIt = x < target.x || x > target.x + target.width
  const isAboveOrBelow = y < target.y || y > target.y + target.height

  return isBesideIt == false && isAboveOrBelow == false
}

// The share of the target where a sticker lands. None of it hangs over the edge.
export function findLanding({ center, target, size }: LandingRequest): Point {
  const shareX = (center.x - target.x) / target.width
  const shareY = (center.y - target.y) / target.height

  return keepWholeInside({ x: shareX, y: shareY }, { target, size })
}

export function keepWholeInside(
  share: Point,
  { target, size }: Pick<LandingRequest, 'target' | 'size'>,
): Point {
  const marginX = Math.min(size / 2 / target.width, 0.5)
  const marginY = Math.min(size / 2 / target.height, 0.5)

  return {
    x: roundShare(keepBetween(share.x, marginX, 1 - marginX)),
    y: roundShare(keepBetween(share.y, marginY, 1 - marginY)),
  }
}

export function findNearestPlace(share: Point): PlaceSpot {
  let nearestSpot = MIDDLE_SPOT

  for (const spot of PLACE_SPOTS) {
    if (measureGap(spot, share) < measureGap(nearestSpot, share)) {
      nearestSpot = spot
    }
  }

  return nearestSpot
}

// Words mostly stand at the top, so of two empty places it takes the lower one.
// When every free place is taken, any place will do.
export function findEmptiestPlace(
  placed: readonly Point[],
  freePlaces: readonly StickerPlace[] = EVERY_PLACE,
): PlaceSpot {
  const freeSpots = PLACE_SPOTS.filter(function isFree({ place }) {
    return freePlaces.includes(place)
  })
  let emptiestSpot = freeSpots[0] ?? MIDDLE_SPOT

  if (freePlaces.includes('middle')) {
    emptiestSpot = MIDDLE_SPOT
  }

  if (placed.length == 0) {
    return emptiestSpot
  }

  for (const spot of freeSpots) {
    if (measureRoom(spot, placed) >= measureRoom(emptiestSpot, placed)) {
      emptiestSpot = spot
    }
  }

  const isTaken = measureRoom(emptiestSpot, placed) < TAKEN_WITHIN

  if (isTaken && freePlaces != EVERY_PLACE) {
    return findEmptiestPlace(placed)
  }

  return emptiestSpot
}

export function findNextPlace(share: Point): PlaceSpot | undefined {
  const nearestSpot = findNearestPlace(share)
  const nearestOrder = PLACE_SPOTS.findIndex(function isNearest(spot) {
    return spot.place == nearestSpot.place
  })

  return PLACE_SPOTS[nearestOrder + 1]
}

function measureRoom(spot: Point, placed: readonly Point[]): number {
  let room = 1

  for (const sticker of placed) {
    room = Math.min(room, measureGap(spot, sticker))
  }

  return room
}

function measureGap(from: Point, to: Point): number {
  return measureLength({ x: from.x - to.x, y: from.y - to.y })
}

function roundShare(share: number): number {
  return Math.round(share * 1000) / 1000
}

function keepBetween(amount: number, least: number, most: number): number {
  return Math.min(Math.max(amount, least), most)
}
