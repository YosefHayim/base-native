import { keepBetween } from '../../device/keep-between'
import { RADIANS_IN_DEGREE } from '../../motion/angles'
import { findLandSpans } from '../land-spans'
import type { MapPoint } from '../location-picker/points'

// A point on a ball of radius 1. East is right, down is down, and near is toward
// you: below zero it lies on the far side.
export interface BallPoint {
  right: number
  down: number
  near: number
}

// What faces you, in degrees.
export type GlobeTurn = MapPoint

export interface GlobeArc {
  // The ids of two places.
  from: string
  to: string
}

// How far to turn, in degrees.
export interface GlobePush {
  east: number
  north: number
}

// Tipped further, the globe would stand on its head.
const LARGEST_TILT = 70

const KEY_DEGREES = 15

const DOT_STEP_DEGREES = 2.6
const ARC_PARTS = 48

// How far the arc between two opposite places rises, as a share of the radius.
export const ARC_HEIGHT = 0.24

const NO_ANGLE = 0.0001

const landDots = { points: [] as BallPoint[] }

// On a globe that has not been turned.
export function placeOnBall({ latitude, longitude }: MapPoint): BallPoint {
  const height = latitude * RADIANS_IN_DEGREE
  const angle = longitude * RADIANS_IN_DEGREE

  return {
    right: Math.cos(height) * Math.sin(angle),
    down: -Math.sin(height),
    near: Math.cos(height) * Math.cos(angle),
  }
}

export function turnBall(point: BallPoint, turn: GlobeTurn): BallPoint {
  const angle = turn.longitude * RADIANS_IN_DEGREE
  const tilt = turn.latitude * RADIANS_IN_DEGREE
  const right = point.right * Math.cos(angle) - point.near * Math.sin(angle)
  const near = point.right * Math.sin(angle) + point.near * Math.cos(angle)

  return {
    right,
    down: point.down * Math.cos(tilt) + near * Math.sin(tilt),
    near: near * Math.cos(tilt) - point.down * Math.sin(tilt),
  }
}

// The land in dots that are equally far apart everywhere, so there are fewer of
// them in a row near the poles. Counted at the first drawing, and then kept.
export function listLandDots(): readonly BallPoint[] {
  if (landDots.points.length > 0) {
    return landDots.points
  }

  const rowCount = Math.floor(180 / DOT_STEP_DEGREES)

  for (const row of Array(rowCount).keys()) {
    const latitude = (row + 0.5) * DOT_STEP_DEGREES - 90
    const spans = findLandSpans(latitude)
    const dotsAround = Math.max(
      1,
      Math.round(
        (360 * Math.cos(latitude * RADIANS_IN_DEGREE)) / DOT_STEP_DEGREES,
      ),
    )

    for (const column of Array(dotsAround).keys()) {
      const longitude = (column / dotsAround) * 360 - 180
      const isOnLand = spans.some(function holdsDot({ west, east }) {
        return west <= longitude && longitude <= east
      })

      if (isOnLand) {
        landDots.points.push(placeOnBall({ latitude, longitude }))
      }
    }
  }

  return landDots.points
}

// The shortest way over the ball. It rises higher the longer it is.
export function listArcPoints(from: MapPoint, to: MapPoint): BallPoint[] {
  return Array.from({ length: ARC_PARTS + 1 }, function placePart(_, part) {
    return findArcPoint(from, to, part / ARC_PARTS)
  })
}

export function findArcPoint(
  from: MapPoint,
  to: MapPoint,
  share: number,
): BallPoint {
  const start = placeOnBall(from)
  const end = placeOnBall(to)
  const angle = measureAngle(start, end)
  const height = 1 + ARC_HEIGHT * (angle / Math.PI) * Math.sin(Math.PI * share)

  if (angle < NO_ANGLE) {
    return start
  }

  // To the exact other side every way is equally short. A hair beside it there
  // is one again.
  if (Math.PI - angle < NO_ANGLE) {
    const besideTo = { ...to, latitude: to.latitude + 0.01 }

    return findArcPoint(from, besideTo, share)
  }

  const startShare = (Math.sin((1 - share) * angle) / Math.sin(angle)) * height
  const endShare = (Math.sin(share * angle) / Math.sin(angle)) * height

  return {
    right: start.right * startShare + end.right * endShare,
    down: start.down * startShare + end.down * endShare,
    near: start.near * startShare + end.near * endShare,
  }
}

// The globe hides what is behind it. An arc that rises beside it stays in view.
export function isHidden({ right, down, near }: BallPoint): boolean {
  return near < 0 && Math.hypot(right, down) < 1
}

// The nearest place under a finger, or none. Reach is a share of the radius.
export function findPlaceAt<Place extends MapPoint>(
  places: readonly Place[],
  turn: GlobeTurn,
  { right, down, reach }: { right: number; down: number; reach: number },
): Place | null {
  let nearestPlace: Place | null = null
  let nearestDistance = reach

  for (const place of places) {
    const point = turnBall(placeOnBall(place), turn)
    const distance = Math.hypot(point.right - right, point.down - down)

    if (point.near > 0 && distance < nearestDistance) {
      nearestPlace = place
      nearestDistance = distance
    }
  }

  return nearestPlace
}

export function pushTurn(turn: GlobeTurn, push: GlobePush): GlobeTurn {
  return {
    longitude: keepOnGlobe(turn.longitude + push.east),
    latitude: limitTilt(turn.latitude + push.north),
  }
}

// Part of the way to a place, over the shorter side of the globe.
export function approachPlace(
  turn: GlobeTurn,
  place: MapPoint,
  share: number,
): GlobeTurn {
  const way = findWay(turn, place)

  return pushTurn(turn, { east: way.east * share, north: way.north * share })
}

export function findWay(turn: GlobeTurn, place: MapPoint): GlobePush {
  return {
    east: keepOnGlobe(place.longitude - turn.longitude),
    north: limitTilt(place.latitude) - turn.latitude,
  }
}

// A globe is never mirrored, so the arrows mean the same in every language.
export function readKeyTurn(key: string): GlobePush | null {
  switch (key) {
    case 'ArrowUp':
      return { east: 0, north: KEY_DEGREES }

    case 'ArrowDown':
      return { east: 0, north: -KEY_DEGREES }

    case 'ArrowRight':
      return { east: KEY_DEGREES, north: 0 }

    case 'ArrowLeft':
      return { east: -KEY_DEGREES, north: 0 }

    default:
      return null
  }
}

function limitTilt(latitude: number): number {
  return keepBetween(latitude, -LARGEST_TILT, LARGEST_TILT)
}

function keepOnGlobe(longitude: number): number {
  return longitude - Math.round(longitude / 360) * 360
}

function measureAngle(from: BallPoint, to: BallPoint): number {
  const closeness =
    from.right * to.right + from.down * to.down + from.near * to.near

  return Math.acos(Math.max(-1, Math.min(closeness, 1)))
}
