import type { Point } from './spread-outlines'

type Pace = 'even' | 'speed-up' | 'slow-down' | 'smooth' | 'heavy' | 'overshoot'

// One moment on a track: the second, the amount there, and the pace towards it.
type TrackMoment = readonly [second: number, amount: number, pace?: Pace]

export type Track = readonly [TrackMoment, ...TrackMoment[]]

interface LimbReach {
  start: Point
  target: Point
  boneLength: number
  pole: Pole
}

// Where a knee or an elbow wants to point. Its depth lets the joint turn
// through the picture without a jump.
interface Pole extends Point {
  depth: number
}

export interface Limb {
  start: Point
  joint: Point
  end: Point
}

interface Ringing {
  secondsSince: number
  calming: number
  swingsPerSecond: number
}

export function mix(start: number, end: number, share: number): number {
  return start + (end - start) * share
}

export function mixPoints(start: Point, end: Point, share: number): Point {
  return { x: mix(start.x, end.x, share), y: mix(start.y, end.y, share) }
}

export function clamp(amount: number, lowest: number, highest: number): number {
  return Math.min(Math.max(amount, lowest), highest)
}

export function smoothen(share: number): number {
  return share * share * (3 - 2 * share)
}

export function slowDown(share: number): number {
  return 1 - (1 - share) ** 3
}

// How much of the time between two seconds has passed, from 0 to 1.
export function readShare(seconds: number, start: number, end: number): number {
  return clamp((seconds - start) / (end - start), 0, 1)
}

// Looks like chance, but the same place always gets the same number from 0 to 1.
export function scatter(column: number, row: number): number {
  const mixed = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453

  return mixed - Math.floor(mixed)
}

// Like Math.min, but the corner between the two is rounded.
export function softMin(
  first: number,
  second: number,
  roundness: number,
): number {
  const share = clamp(0.5 + (second - first) / (2 * roundness), 0, 1)

  return mix(second, first, share) - roundness * share * (1 - share)
}

export function readTrack(track: Track, seconds: number): number {
  let [previousSecond, previousAmount] = track[0]

  for (const [second, amount, pace = 'smooth'] of track) {
    if (seconds < second) {
      const share = readShare(seconds, previousSecond, second)

      return mix(previousAmount, amount, applyPace(share, pace))
    }

    previousSecond = second
    previousAmount = amount
  }

  return previousAmount
}

function applyPace(share: number, pace: Pace): number {
  switch (pace) {
    case 'even':
      return share

    case 'speed-up':
      return share * share

    case 'slow-down':
      return 1 - (1 - share) * (1 - share)

    case 'smooth':
      return smoothen(share)

    case 'heavy':
      return smoothen(share ** 1.25)

    case 'overshoot': {
      const left = share - 1

      return 1 + 2.4 * left ** 3 + 1.4 * left ** 2
    }
  }
}

export function readSpeed(
  readAmount: (seconds: number) => number,
  seconds: number,
): number {
  const step = 1 / 120

  return (readAmount(seconds + step) - readAmount(seconds - step)) / (2 * step)
}

// Goes from 0 to 1, swings past it and settles.
export function settle({
  secondsSince,
  calming,
  swingsPerSecond,
}: Ringing): number {
  if (secondsSince <= 0) {
    return 0
  }

  const swing = Math.cos(secondsSince * swingsPerSecond * Math.PI * 2)

  return 1 - Math.exp(-secondsSince * calming) * swing
}

// Zero before and after, with one push that rings out.
export function shake({
  secondsSince,
  calming,
  swingsPerSecond,
}: Ringing): number {
  if (secondsSince <= 0) {
    return 0
  }

  const swing = Math.sin(secondsSince * swingsPerSecond * Math.PI * 2)

  return Math.exp(-secondsSince * calming) * swing
}

// Straight down is 0, to the right is positive.
export function moveAlongAngle(
  start: Point,
  angle: number,
  distance: number,
): Point {
  return {
    x: start.x + Math.sin(angle) * distance,
    y: start.y + Math.cos(angle) * distance,
  }
}

// Two bones of the same length from a fixed joint to a target. A target too far
// away is not reached, so a limb never gets longer.
export function reachWithTwoBones({
  start,
  target,
  boneLength,
  pole,
}: LimbReach): Limb {
  const wantedDistance =
    Math.hypot(target.x - start.x, target.y - start.y) || 0.001
  const distance = Math.min(wantedDistance, boneLength * LONGEST_REACH)
  const alongX = (target.x - start.x) / wantedDistance
  const alongY = (target.y - start.y) / wantedDistance

  const bend = Math.sqrt(boneLength ** 2 - (distance / 2) ** 2)
  const poleAlong = pole.x * alongX + pole.y * alongY
  const sideX = pole.x - poleAlong * alongX
  const sideY = pole.y - poleAlong * alongY
  const sideLength = Math.hypot(sideX, sideY, pole.depth)

  return {
    start,
    joint: {
      x: start.x + (alongX * distance) / 2 + (sideX / sideLength) * bend,
      y: start.y + (alongY * distance) / 2 + (sideY / sideLength) * bend,
    },
    end: { x: start.x + alongX * distance, y: start.y + alongY * distance },
  }
}

// A curve that is pulled towards one bend.
export function followCurve(
  curve: { from: Point; bend: Point; to: Point },
  share: number,
): Point {
  const firstHalf = mixPoints(curve.from, curve.bend, share)
  const secondHalf = mixPoints(curve.bend, curve.to, share)

  return mixPoints(firstHalf, secondHalf, share)
}

export function round(length: number): number {
  return Math.round(length * 100) / 100
}

export function writePoint({ x, y }: Point): string {
  return `${round(x)} ${round(y)}`
}

export function drawLine(points: readonly Point[]): string {
  return `M${points.map(writePoint).join('L')}`
}

export function drawOval(
  { x, y }: Point,
  radiusX: number,
  radiusY: number,
): string {
  const left = `${round(x - radiusX)} ${round(y)}`
  const right = `${round(x + radiusX)} ${round(y)}`
  const size = `${round(radiusX)} ${round(radiusY)}`

  return `M${left}A${size} 0 1 1 ${right}A${size} 0 1 1 ${left}Z`
}

export function toDegrees(angle: number): number {
  return (angle * 180) / Math.PI
}

// Not quite two bones, because a straight limb has no side to bend to.
const LONGEST_REACH = 1.995
