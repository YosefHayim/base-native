import { keepBetween } from '../device/keep-between'
import { mix, mixPoints, readShare, round, scatter } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

// The seconds in this file run towards the dark theme. For the light one the
// same film runs backwards, and the pull becomes a push.
export const DUST_SECONDS = 1.7

// The hole in the dust, through which the light page is seen.
const HOLE_STARTS_CLOSING = 0.16
export const HOLE_IS_CLOSED = 1.46

// The nearer the dust is, the stronger the magnet pulls.
const CLOSING_CURVE = 1.7
const FARTHEST_START = 1.12

const EDGE_CORNERS = 320
const LONGEST_SPIKE = 32

export interface Needle {
  // Stays the same as long as the needle is there.
  order: number
  tail: Point
  tip: Point
}

export function findHoleRadius(seconds: number, screen: SceneScreen): number {
  const share = readShare(seconds, HOLE_STARTS_CLOSING, HOLE_IS_CLOSED)
  const start = findFarthestCorner(screen) * FARTHEST_START + LONGEST_SPIKE

  return start * (1 - share ** CLOSING_CURVE)
}

// Dust sticks together in spikes, and every spike points at the magnet.
export function outlineHole(seconds: number, screen: SceneScreen): Point[] {
  const radius = findHoleRadius(seconds, screen)
  const corners = [...Array(EDGE_CORNERS).keys()]

  return corners.map(function placeCorner(corner) {
    const angle = (corner / EDGE_CORNERS) * Math.PI * 2
    const wave = Math.sin(angle * 9 + seconds * 5) * 0.5 + 0.5
    const spike = scatter(corner, 3) ** 4 * 0.6 + wave * 0.4
    const length = spike * Math.min(LONGEST_SPIKE, radius * 0.5)

    return placeAround(screen.button, angle, radius - length)
  })
}

// Single needles are faster than the mass behind them, so they fly ahead of it
// through the hole, on the bent lines that a magnet draws.
export function listFlyingNeedles(
  seconds: number,
  screen: SceneScreen,
): Needle[] {
  const needles: Needle[] = []

  for (const order of Array(countNeedles(screen)).keys()) {
    const leavesAt = mix(FIRST_LEAVES_AT, LAST_LEAVES_AT, scatter(order, 1))
    const timeLeft = HOLE_IS_CLOSED - leavesAt
    const arrivesAt = leavesAt + timeLeft * mix(0.45, 0.8, scatter(order, 2))
    const flown = readShare(seconds, leavesAt, arrivesAt)

    if (flown > 0 && flown < 1) {
      const start = findHoleRadius(leavesAt, screen)
      const angle = scatter(order, 4) * Math.PI * 2
      const path = { screen, start, angle }
      const tip = followPath(path, flown)
      const lastPlace = followPath(path, flown - 0.03)
      const flownWay = Math.hypot(tip.x - lastPlace.x, tip.y - lastPlace.y)
      const longest = mix(6, LONGEST_NEEDLE, scatter(order, 7))
      const lengthShare = Math.min(longest / Math.max(flownWay, 1), 1)

      needles.push({ order, tail: mixPoints(tip, lastPlace, lengthShare), tip })
    }
  }

  return needles
}

const FIRST_LEAVES_AT = 0.14
const LAST_LEAVES_AT = 1.24
const LONGEST_NEEDLE = 17

// Fewer on a phone, where they would cover everything.
function countNeedles({ width, height }: SceneScreen): number {
  return Math.round(keepBetween((width * height) / 700, 420, 1700))
}

// The mass isn't solid at its edge. Needles stand out of it everywhere.
export function listEdgeNeedles(
  seconds: number,
  screen: SceneScreen,
): Needle[] {
  const radius = findHoleRadius(seconds, screen)
  const needles: Needle[] = []

  for (const order of Array(EDGE_NEEDLES).keys()) {
    const angle = ((order + scatter(order, 8)) / EDGE_NEEDLES) * Math.PI * 2
    const longest = Math.min(LONGEST_SPIKE * 1.5, radius * 0.6)
    const length = longest * mix(0.35, 1, scatter(order, 9))
    const root = placeAround(screen.button, angle, radius)

    if (isOnScreen(root, screen)) {
      const lean = mix(-0.03, 0.03, scatter(order, 10))
      const tip = placeAround(screen.button, angle + lean, radius - length)

      needles.push({ order, tail: root, tip })
    }
  }

  return needles
}

const EDGE_NEEDLES = 760

function isOnScreen({ x, y }: Point, { width, height }: SceneScreen): boolean {
  const isBeside = x < -LONGEST_SPIKE || x > width + LONGEST_SPIKE
  const isAboveOrBelow = y < -LONGEST_SPIKE || y > height + LONGEST_SPIKE

  return isBeside == false && isAboveOrBelow == false
}

interface NeedlePath {
  screen: SceneScreen
  start: number
  angle: number
}

function followPath(
  { screen, start, angle }: NeedlePath,
  flown: number,
): Point {
  const share = Math.max(flown, 0) ** PULL_CURVE
  const bend = Math.sin(angle * 2) * STRONGEST_BEND

  return placeAround(screen.button, angle + bend * share, start * (1 - share))
}

const PULL_CURVE = 2.1
const STRONGEST_BEND = 0.36

// What has arrived stands on the magnet like fur.
export function listFurNeedles({
  screen,
  seconds,
  length,
}: {
  screen: SceneScreen
  seconds: number
  length: number
}): Needle[] {
  const needles = [...Array(FUR_NEEDLES).keys()]

  return needles.map(function standUp(order) {
    const angle = ((order + scatter(order, 5)) / FUR_NEEDLES) * Math.PI * 2
    const trembling = Math.sin(seconds * 34 + order * 2.4) * 0.08
    const ownLength = length * mix(0.45, 1, scatter(order, 6))

    return {
      order,
      tail: placeAround(screen.button, angle, MAGNET_RADIUS),
      tip: placeAround(
        screen.button,
        angle + trembling,
        MAGNET_RADIUS + ownLength,
      ),
    }
  })
}

const FUR_NEEDLES = 84

// A little less than the button, which covers the roots of the fur.
const MAGNET_RADIUS = 16

// One path for all of them, because a browser draws one long path faster than
// many short ones.
export function drawNeedles(needles: readonly Needle[]): string {
  const lines = needles.map(function drawNeedle({ tail, tip }) {
    return `M${round(tail.x)} ${round(tail.y)}L${round(tip.x)} ${round(tip.y)}`
  })

  return lines.join('')
}

function placeAround(middle: Point, angle: number, distance: number): Point {
  return {
    x: middle.x + Math.cos(angle) * distance,
    y: middle.y + Math.sin(angle) * distance,
  }
}

function findFarthestCorner({ width, height, button }: SceneScreen): number {
  const farthestX = Math.max(button.x, width - button.x)
  const farthestY = Math.max(button.y, height - button.y)

  return Math.hypot(farthestX, farthestY)
}
