import { keepBetween } from '../device/keep-between'
import {
  drawOval,
  mix,
  moveAlongAngle,
  readShare,
  round,
  slowDown,
  writePoint,
} from './scene-motion'
import { drawPolygon, type Point, placeOnCircle } from './spread-outlines'
import type {
  PageCut,
  SceneScreen,
  SceneShape,
} from './theme-scene/theme-scene'

// One clap that everybody can see.
export interface Clap extends SceneScreen {
  // Between the two hands, at the moment they touch.
  startsAt: Point
  secondsSince: number
  // From the hands to the farthest corner.
  crossingSeconds: number
  // How large everything is drawn. 1 on a phone.
  size: number
}

// A wave that rings along a circle: spikes at first, soft hills later.
interface RingingEdge {
  middle: Point
  radius: number
  secondsSince: number
  size: number
}

// The first clap is gone before the second one starts.
export const FIRST_CROSSING_SECONDS = 0.49
export const SECOND_CROSSING_SECONDS = 0.62

const CORNERS_ON_EDGE = 480
const SPIKES = 16
const RIPPLES = 60
const THICKEST_WAVE = 52
const HIGHEST_RIPPLE = 10
const ECHOES = [0.05, 0.1, 0.16]
const SPARK_SECONDS = 0.26
const DUST_SECONDS = 0.5
const DUST_COLOR = '#f0a92b'

// The front of the sound is the edge of the new page.
export function cutAlongFront(clap: Clap): PageCut {
  const edge = { ...clap, middle: clap.startsAt, radius: findFront(clap) }
  const outline = ringAlongEdge(edge)

  return {
    kind: 'cut',
    outline,
    phoneCut: cutCircle(clap.startsAt, findNearest(clap.startsAt, outline)),
  }
}

// The first clap is only a passing wave. In it you see the new page for a moment.
export function cutPassingWave(clap: Clap): PageCut {
  const front = findFront(clap)
  const thickness = mix(16, THICKEST_WAVE, readShareOfWay(clap)) * clap.size
  const edge = { ...clap, middle: clap.startsAt }
  const outerEdge = ringAlongEdge({ ...edge, radius: front })
  const innerEdge = ringAlongEdge({
    ...edge,
    radius: Math.max(front - thickness, 0),
  })

  return {
    kind: 'cut',
    outline: joinToRing(outerEdge, innerEdge),
    // A phone can't cut a ring, so there the wave has only the new page color.
    phoneCut: cutCircle(
      { x: clap.startsAt.x + front - thickness / 2, y: clap.startsAt.y },
      0,
    ),
  }
}

export function isCrossing({ secondsSince, crossingSeconds }: Clap): boolean {
  return secondsSince > 0 && secondsSince < crossingSeconds
}

// When the front of the sound has come this far.
export function findSecondsToReach(clap: Clap, place: Point): number {
  const distance = measure(clap.startsAt, place)

  return (distance / findLongestWay(clap)) * clap.crossingSeconds
}

function findFront(clap: Clap): number {
  return findLongestWay(clap) * readShareOfWay(clap)
}

function readShareOfWay({ secondsSince, crossingSeconds }: Clap): number {
  return readShare(secondsSince, 0, crossingSeconds)
}

// To the farthest corner, and a little on, so that no wave is left on the screen.
function findLongestWay({ startsAt, width, height, size }: Clap): number {
  const across = Math.max(startsAt.x, width - startsAt.x)
  const down = Math.max(startsAt.y, height - startsAt.y)

  return Math.hypot(across, down) + (THICKEST_WAVE + HIGHEST_RIPPLE) * size
}

function ringAlongEdge({
  middle,
  radius,
  secondsSince,
  size,
}: RingingEdge): Point[] {
  const burst = Math.exp(-7 * secondsSince) * 20 * size
  const ringing = Math.cos(secondsSince * 26) * 7 * size
  const ripple = ringing * readShare(secondsSince, 0.06, 0.24)
  const softened = readShare(secondsSince, 0.02, 0.1)
  // Close to the hands the spikes are not larger than the sound itself.
  const spikeHeight = Math.min(burst, radius * 0.5)

  return [...Array(CORNERS_ON_EDGE).keys()].map(function placeCorner(corner) {
    const turn = corner / CORNERS_ON_EDGE
    const sharpSpike = Math.abs(((turn * SPIKES * 2) % 2) - 1)
    const softSpike = 0.5 + 0.5 * Math.cos(turn * SPIKES * Math.PI * 2)
    const spike = mix(sharpSpike, softSpike, softened)
    const hill = Math.cos(turn * RIPPLES * Math.PI * 2)
    const isLongSpike = Math.floor(turn * SPIKES + 0.5) % 2 == 0
    const spikeShare = 0.55 + 0.45 * Number(isLongSpike)
    const wave = spike * spikeShare * spikeHeight + hill * ripple

    return placeOnCircle(
      { ...middle, radius: Math.max(radius + wave, 0) },
      turn,
    )
  })
}

// The inner edge runs the other way around, so it is a hole.
function joinToRing(outerEdge: Point[], innerEdge: Point[]): Point[] {
  return [
    ...outerEdge,
    ...outerEdge.slice(0, 1),
    ...innerEdge.slice(0, 1),
    ...[...innerEdge].reverse(),
  ]
}

function cutCircle(middle: Point, radius: number): PageCut['phoneCut'] {
  return {
    kind: 'oval',
    middle,
    radiusAlong: radius,
    radiusAcross: radius,
    turn: 0,
  }
}

function findNearest(middle: Point, corners: readonly Point[]): number {
  const distances = corners.map(function measureCorner(corner) {
    return measure(middle, corner)
  })

  return Math.min(...distances)
}

function measure(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y)
}

// Thin rings that follow the front and get weaker.
export function drawEchoes(clap: Clap): SceneShape[] {
  return ECHOES.flatMap(function drawEcho(delay, place) {
    const secondsSince = clap.secondsSince - delay
    const strength = 1 - readShare(secondsSince, 0.1, 0.42)

    if (secondsSince <= 0 || strength <= 0) {
      return []
    }

    const echo = { ...clap, secondsSince }
    const outline = ringAlongEdge({
      ...echo,
      middle: clap.startsAt,
      radius: findFront(echo),
    })

    return [
      {
        path: drawPolygon(outline),
        stroke: 'ink',
        strokeWidth: round((2.4 - place * 0.5) * clap.size),
        opacity: round(strength * (0.7 - place * 0.18)),
      },
    ]
  })
}

// Short rays and dust that jump away from the hands.
export function drawSparks(clap: Clap): SceneShape[] {
  const { secondsSince, startsAt, size } = clap

  if (secondsSince <= 0 || secondsSince > DUST_SECONDS) {
    return []
  }

  const dust = DUST.map(function drawGrain({ angle, speed, radius }) {
    const flown = slowDown(readShare(secondsSince, 0, DUST_SECONDS)) * speed
    const place = moveAlongAngle(startsAt, angle, flown * size)
    const fallen = 90 * secondsSince ** 2 * size
    const left = 1 - secondsSince / DUST_SECONDS
    const shownRadius = keepBetween(radius * left * 1.6, 0, radius) * size

    return {
      path: drawOval(
        { x: place.x, y: place.y + fallen },
        shownRadius,
        shownRadius,
      ),
      fill: DUST_COLOR,
    } as const
  })

  if (secondsSince > SPARK_SECONDS) {
    return dust
  }

  const front = slowDown(readShare(secondsSince, 0, SPARK_SECONDS))
  const back = readShare(secondsSince, 0.05, SPARK_SECONDS)

  const rays = RAY_ANGLES.map(function drawRay(angle, place) {
    const length = 40 + 12 * (place % 2)
    const start = moveAlongAngle(startsAt, angle, mix(13, length, back) * size)
    const end = moveAlongAngle(startsAt, angle, mix(13, length, front) * size)

    return `M${writePoint(start)}L${writePoint(end)}`
  })

  return [
    { path: rays.join(''), stroke: 'ink', strokeWidth: round(2.4 * size) },
    ...dust,
  ]
}

// Straight down is 0. No ray runs into the face or the arms.
const RAY_ANGLES = [1.1, 1.55, 2, 2.45, 2.9, 3.35, 3.8]

const DUST = [
  { angle: 1.3, speed: 44, radius: 2 },
  { angle: 1.8, speed: 62, radius: 1.5 },
  { angle: 2.3, speed: 50, radius: 2.4 },
  { angle: 2.7, speed: 70, radius: 1.6 },
  { angle: 3.1, speed: 48, radius: 2 },
  { angle: 3.6, speed: 58, radius: 1.4 },
]
