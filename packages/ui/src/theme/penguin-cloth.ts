import { keepBetween } from '../device/keep-between'
import {
  drawLine,
  followCurve,
  mix,
  readShare,
  settle,
  smoothen,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type {
  PageCut,
  SceneScreen,
  SceneShape,
} from './theme-scene/theme-scene'

// The left edge of the cloth, from the top of the screen to the bottom.
export type Hem = Point[]

const STEPS_IN_HEM = 100
const FLUTTER = 5
const FLUTTERS_PER_SECOND = 4
const LINE = 1.5
const FOLD = '#101012'
const FOLDS = [
  { behindHem: 13, opacity: 0.16 },
  { behindHem: 32, opacity: 0.1 },
]

// Away from the screen, so its own edge is never seen.
const FAR_RIGHT = 200

// The cloth is whipped off to the right. Its upper end goes first.
export function pullClothOff(seconds: number, { width, height }: SceneScreen) {
  const travel = width + 90
  const flying = readShare(seconds, 0.5, 0.62)

  return drawHem(height, function findAcross(down) {
    const upper = readShare(seconds, 0.5, 0.8) ** 2
    const middle = readShare(seconds, 0.52, 0.83) ** 2
    const lower = readShare(seconds, 0.52, 0.9) ** 2
    const pulled = bendHem([upper, middle, lower], down)

    return -12 + travel * pulled + flutter(seconds, down * height) * flying
  })
}

// He pulls the cloth in at the right edge of the screen and throws it over
// everything. As long as it's in his hands, the hem runs through them.
export function throwClothOn(
  seconds: number,
  hand: Point,
  { width, height }: SceneScreen,
): Hem {
  const waitingAt = width + 16
  const travel = waitingAt + 26

  function throwFrom(start: number, calming: number): number {
    const secondsSince = seconds - start

    return settle({ secondsSince, calming, swingsPerSecond: 0.95 })
  }

  const takingHold = smoothen(readShare(seconds, 0.16, 0.28))
  const landing = 1 - readShare(seconds, 0.6, 0.85)

  // How far above and below his hands the cloth comes along.
  const pulledAlong = 60 + (width - hand.x) * 0.3

  return drawHem(height, function findAcross(down) {
    const upper = throwFrom(0.36, 8.5)
    const middle = throwFrom(0.38, 7.5)
    const lower = throwFrom(0.43, 7.5)
    const thrown = bendHem([upper, middle, lower], down)
    const across =
      waitingAt -
      travel * thrown +
      flutter(seconds, down * height) * landing * keepBetween(thrown * 4, 0, 1)

    const besideHand = Math.abs(down * height - hand.y) / pulledAlong
    const pulledIn = takingHold * Math.exp(-(besideHand ** 2))
    const behindHand = Math.max(across - hand.x, 0)

    return across - behindHand * pulledIn
  })
}

function flutter(seconds: number, y: number): number {
  return (
    FLUTTER * Math.sin(y / 46 - seconds * FLUTTERS_PER_SECOND * Math.PI * 2)
  )
}

function bendHem(
  [upper, middle, lower]: [number, number, number],
  down: number,
): number {
  const curve = {
    from: { x: upper, y: 0 },
    bend: { x: middle, y: 0.5 },
    to: { x: lower, y: 1 },
  }

  return followCurve(curve, down).x
}

function drawHem(height: number, findAcross: (down: number) => number): Hem {
  return [...Array(STEPS_IN_HEM + 1).keys()].map(function placeStep(step) {
    const down = step / STEPS_IN_HEM

    return { x: findAcross(down), y: down * height }
  })
}

export function readHem(hem: Hem, y: number, height: number): number {
  const step = keepBetween((y / height) * STEPS_IN_HEM, 0, STEPS_IN_HEM)
  const above = hem[Math.floor(step)] ?? { x: 0, y: 0 }
  const below = hem[Math.floor(step) + 1] ?? above

  return mix(above.x, below.x, step % 1)
}

export function cutAlongHem(hem: Hem, { width, height }: SceneScreen): PageCut {
  return {
    kind: 'cut',
    outline: [
      ...hem,
      { x: width + FAR_RIGHT, y: height },
      { x: width + FAR_RIGHT, y: 0 },
    ],
    phoneCut: findStraightCut(hem, height),
  }
}

// The nearest straight line that lies inside the cloth everywhere.
function findStraightCut(hem: Hem, height: number): PageCut['phoneCut'] {
  const upperX = hem[0]?.x ?? 0
  const lowerX = hem.at(-1)?.x ?? 0

  const besideLine = hem.map(function measure({ x, y }) {
    return x - mix(upperX, lowerX, y / height)
  })
  const inside = Math.max(...besideLine)
  const length = Math.hypot(height, lowerX - upperX)

  return {
    kind: 'line',
    through: { x: mix(upperX, lowerX, 0.5) + inside, y: height / 2 },
    arrow: { x: height / length, y: (upperX - lowerX) / length },
  }
}

// Two soft lines that follow the hem.
export function drawFolds(hem: Hem, strength: number): SceneShape[] {
  if (strength < 0.02) {
    return []
  }

  return FOLDS.map(function drawFold({ behindHem, opacity }) {
    const line = hem.map(function moveBehind({ x, y }) {
      return { x: x + behindHem, y }
    })

    return {
      path: drawLine(line),
      stroke: FOLD,
      strokeWidth: LINE,
      opacity: opacity * strength,
    }
  })
}
