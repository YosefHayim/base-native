// How milk becomes a heart, seen from above. The middle of the cup is 0, 0 and
// down is positive. Every moment is a part of the whole pour, from 0 to 1.

export interface Point {
  x: number
  y: number
}

export interface MilkRing {
  color: 'milk' | 'coffee'
  outline: string
}

interface RingPlan {
  color: MilkRing['color']
  radius: number
  startsAt: number
}

// Each new ring starts under the stream and pushes the older ones to the edge.
const ringPlans: readonly RingPlan[] = [
  { color: 'milk', radius: 53, startsAt: 0.14 },
  { color: 'coffee', radius: 43, startsAt: 0.25 },
  { color: 'milk', radius: 37.5, startsAt: 0.29 },
  { color: 'coffee', radius: 27.5, startsAt: 0.4 },
  { color: 'milk', radius: 22, startsAt: 0.44 },
]

const RING_GROWTH = 0.34
const PULL_STARTS_AT = 0.68
const PULL_ENDS_AT = 0.88
const POUR_STARTS_AT = 0.13
const PITCHER_ARRIVES_AT = 0.12
const SWING_ENDS_AT = 0.6
const SWINGS = 4
const SWING_REACH = 9
const OUTLINE_POINTS = 72

const POUR_PLACE: Point = { x: 0, y: 14 }
const TOP_OF_HEART: Point = { x: 0, y: -44 }
const TIP_OF_HEART: Point = { x: 0, y: 48 }
// A heart reaches further down than up, so it moves up to stand in the middle.
const HEART_MOVES_UP = 4
// So its shoulders stay clear of the wall of the cup.
const HEART_SIZE = 0.92
// The top becomes a heart first, and the tip last, just like the pull.
const PULL_REACHES_TIP_AT = 0.45
const OUTSIDE: Point = { x: 190, y: -170 }

export function readMilkRings(pour: number): readonly MilkRing[] {
  const pull = readPart(pour, PULL_STARTS_AT, PULL_ENDS_AT)
  const stream = { x: readSwing(pour), y: POUR_PLACE.y }

  return ringPlans.map(function drawRing({ color, radius, startsAt }) {
    const growth = easeOut(readPart(pour, startsAt, startsAt + RING_GROWTH))
    const middle = moveBetween(stream, { x: 0, y: 0 }, growth)

    return {
      color,
      outline: writeOutline({ middle, radius: radius * growth, pull }),
    }
  })
}

// Where the milk meets the coffee: it swings while the rings grow, goes up, and
// is then pulled down through all of them.
export function readPourPoint(pour: number): Point {
  if (pour < PITCHER_ARRIVES_AT) {
    const arrived = easeOut(readPart(pour, 0, PITCHER_ARRIVES_AT))

    return moveBetween(OUTSIDE, POUR_PLACE, arrived)
  }

  if (pour < SWING_ENDS_AT) {
    return { x: readSwing(pour), y: POUR_PLACE.y }
  }

  if (pour < PULL_STARTS_AT) {
    const lifted = readPart(pour, SWING_ENDS_AT, PULL_STARTS_AT)

    return moveBetween(POUR_PLACE, TOP_OF_HEART, easeInAndOut(lifted))
  }

  if (pour < PULL_ENDS_AT) {
    const pulled = readPart(pour, PULL_STARTS_AT, PULL_ENDS_AT)

    return moveBetween(TOP_OF_HEART, TIP_OF_HEART, easeInAndOut(pulled))
  }

  const left = readPart(pour, PULL_ENDS_AT, 1)

  return moveBetween(TIP_OF_HEART, OUTSIDE, left * left)
}

// How far aside the hand swings the pitcher. It ends where it started.
function readSwing(pour: number): number {
  const swung = readPart(pour, PITCHER_ARRIVES_AT, SWING_ENDS_AT)

  return Math.sin(swung * SWINGS * Math.PI * 2) * SWING_REACH
}

// The pitcher is only seen near the cup: from 0, not there, to 1.
export function readPitcherPresence(pour: number): number {
  const arrived = readPart(pour, 0, 0.05)
  const left = readPart(pour, 0.94, 1)

  return arrived * (1 - left)
}

// From 0, no milk, to 1. It gets thin for the last pull.
export function readStreamWidth(pour: number): number {
  const opened = readPart(pour, POUR_STARTS_AT, POUR_STARTS_AT + 0.04)
  const closed = readPart(pour, PULL_STARTS_AT - 0.06, PULL_ENDS_AT)

  return opened * (1 - closed)
}

interface Ring {
  middle: Point
  radius: number
  // From 0, a circle, to 1, a heart.
  pull: number
}

// A circle that is pulled into a heart. Both are walked around from the top, so
// each point of one knows its place in the other.
function writeOutline({ middle, radius, pull }: Ring): string {
  const points = Array.from(
    { length: OUTLINE_POINTS },
    function placePoint(_emptyPoint, pointNumber) {
      const angle = (pointNumber / OUTLINE_POINTS) * Math.PI * 2
      const onCircle = findOnCircle(angle)
      const pulled = readPullAt(onCircle, pull)
      const point = moveBetween(onCircle, findOnHeart(angle), pulled)
      const x = middle.x + point.x * radius
      const y = middle.y + point.y * radius - HEART_MOVES_UP * pulled

      return `${x.toFixed(2)} ${y.toFixed(2)}`
    },
  )

  return `M${points.join('L')}Z`
}

// How far the pull has changed one point of a circle, from 0 to 1.
function readPullAt(onCircle: Point, pull: number): number {
  const depth = (onCircle.y + 1) / 2
  const reachedAt = depth * PULL_REACHES_TIP_AT
  const changed = readPart(pull, reachedAt, reachedAt + 1 - PULL_REACHES_TIP_AT)

  return easeInAndOut(changed)
}

function findOnCircle(angle: number): Point {
  return { x: Math.sin(angle), y: -Math.cos(angle) }
}

// The well-known curve of a heart, nearly as large as the circle around it.
function findOnHeart(angle: number): Point {
  const across = 16 * Math.sin(angle) ** 3
  const up =
    13 * Math.cos(angle) -
    5 * Math.cos(2 * angle) -
    2 * Math.cos(3 * angle) -
    Math.cos(4 * angle)

  return { x: (across / 16) * HEART_SIZE, y: (-up / 16) * HEART_SIZE }
}

function moveBetween(from: Point, to: Point, share: number): Point {
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
  }
}

// How much of the time between two moments is over, from 0 to 1.
function readPart(moment: number, start: number, end: number): number {
  const part = (moment - start) / (end - start)

  return Math.min(Math.max(part, 0), 1)
}

function easeOut(share: number): number {
  return 1 - (1 - share) ** 3
}

function easeInAndOut(share: number): number {
  return (1 - Math.cos(share * Math.PI)) / 2
}
