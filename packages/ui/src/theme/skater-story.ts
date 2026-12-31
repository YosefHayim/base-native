import { keepBetween } from '../device/keep-between'
import { findDrawingSize } from './figure-parts'
import {
  followCurve,
  mix,
  mixPoints,
  readShare,
  slowDown,
  smoothen,
} from './scene-motion'
import { BEAR_SIZE_ON_PHONE, type BearPose } from './skater-bear'
import type { Point } from './spread-outlines'
import type { SceneMoment, SceneScreen } from './theme-scene/theme-scene'

interface CutCurve {
  start: Point
  firstBend: Point
  secondBend: Point
  end: Point
}

export interface SkatingBear {
  pose: BearPose
  isBehindButton: boolean
  // How much of the cut is drawn on the ice.
  cutShare: number
}

interface Hop {
  from: Point
  to: Point
  highest: number
  share: number
  size: number
  largestSize: number
}

interface GlideHome {
  from: Point
  bend: Point
  to: Point
}

export const CUT_THROUGH = 0.7
export const BACK_IN_BUTTON = { night: 1.78, day: 1.66 }

const LANDS_FROM_BUTTON = 0.24
const LEAVES_THE_SCREEN = 0.86
const GLIDES_IN = 0.92
const JUMPS_HOME = 1.52
const LEAP_LANDS = 0.72
const SEAM_CLOSED = 1.42

const BEAR_HEIGHT = 80
const SIZE_IN_BUTTON = 0.3
const FOOT_IN_BUTTON = 12

// A leap of the bear starts and ends a little way along the cut.
const NEAR_START = 0.03
const NEAR_END = 0.94

export function findBearSize(screen: SceneScreen): number {
  return BEAR_SIZE_ON_PHONE * findDrawingSize(screen)
}

// One large S from the right edge below the button to the lower left. On a wide
// screen it swings less, or nobody could follow the bear.
export function listCutPoints(screen: SceneScreen): CutCurve {
  const { width, height, button } = screen
  const roomForBear = BEAR_HEIGHT * findBearSize(screen)
  const startY = keepBetween(button.y + 38, roomForBear + 8, height * 0.45)
  const swing = mix(0.85, 0.3, readShare(width, 500, 1200))

  return {
    start: { x: width, y: startY },
    firstBend: { x: -width * swing, y: startY + 14 },
    secondBend: { x: width * (1 + swing), y: height * 0.8 },
    end: { x: 0, y: height * 0.92 },
  }
}

export function findOnCut(cut: CutCurve, share: number): Point {
  const { start, firstBend, secondBend, end } = cut
  const first = followCurve(
    { from: start, bend: firstBend, to: secondBend },
    share,
  )
  const second = followCurve(
    { from: firstBend, bend: secondBend, to: end },
    share,
  )

  return mixPoints(first, second, share)
}

export function findBear(seconds: number, moment: SceneMoment): SkatingBear {
  if (moment.isGettingDark) {
    return findBearForNight(seconds, moment)
  }

  return findBearForDay(seconds, moment)
}

function findBearForNight(seconds: number, moment: SceneMoment): SkatingBear {
  const cut = listCutPoints(moment)
  const size = findBearSize(moment)

  if (seconds < LANDS_FROM_BUTTON) {
    const share = readShare(seconds, 0.02, LANDS_FROM_BUTTON)
    const peeking = peekOut(moment)
    const landing = findOnCut(cut, NEAR_START)

    return {
      pose: {
        ...hop({
          from: peeking,
          to: landing,
          highest: 46 * size,
          share,
          size: mix(peeking.size, size, slowDown(share)),
          largestSize: size,
        }),
        facing: 1,
        lean: 0,
        spread: share,
        tuck: 0.4 * Math.sin(share * Math.PI),
        scarf: mix(0.2, 1, share),
      },
      isBehindButton: share < 0.5,
      cutShare: 0,
    }
  }

  if (seconds < LEAVES_THE_SCREEN) {
    const skated = readShare(seconds, LANDS_FROM_BUTTON, CUT_THROUGH)
    const share = findCuttingShare(skated)
    const now = findOnCut(cut, share)
    const facing = findFacing(now, findOnCut(cut, share + 0.01))
    const beyond = readShare(seconds, CUT_THROUGH, LEAVES_THE_SCREEN)

    return {
      pose: {
        x: now.x - beyond * 160 * size,
        y: now.y,
        size,
        facing,
        lean: -9 * facing * readShare(skated, 0, 0.12),
        spread: 1 - 0.7 * Math.sin(skated * Math.PI * 2) ** 2,
        tuck: Math.sin(readShare(seconds, LANDS_FROM_BUTTON, 0.36) * Math.PI),
        scarf: 1,
      },
      isBehindButton: false,
      cutShare: share,
    }
  }

  return findBearGoingHome(seconds, moment)
}

// It leaves with speed and never brakes on the ice.
function findCuttingShare(skated: number): number {
  const brakingCutOff = 0.86
  const sped = smoothen(skated * brakingCutOff) / smoothen(brakingCutOff)

  return NEAR_START + (1.02 - NEAR_START) * sped
}

function findBearGoingHome(seconds: number, moment: SceneMoment): SkatingBear {
  const size = findBearSize(moment)
  const glideHome = findGlideHome(moment)

  if (seconds < JUMPS_HOME) {
    const glided = readGlide(seconds)

    return {
      pose: {
        ...followCurve(glideHome, glided),
        size,
        facing: -1,
        lean: 10 * (1 - glided),
        spread: 1,
        tuck: 0.5 * readShare(seconds, 1.42, JUMPS_HOME),
        scarf: 1 - 0.4 * glided,
      },
      isBehindButton: false,
      cutShare: 1,
    }
  }

  const share = readShare(seconds, JUMPS_HOME, BACK_IN_BUTTON.night)
  const from = followCurve(glideHome, readGlide(JUMPS_HOME))

  return {
    pose: {
      ...hop({
        from,
        to: findInside(moment),
        highest: 62,
        share,
        size: mix(size, SIZE_IN_BUTTON, share * share),
        largestSize: size,
      }),
      facing: -1,
      lean: 0,
      spread: 1 - share,
      tuck: 0.5 * (1 - share),
      scarf: 0.6 + 0.4 * share,
    },
    isBehindButton: share > 0.62,
    cutShare: 1,
  }
}

function readGlide(seconds: number): number {
  return slowDown(readShare(seconds, GLIDES_IN, 1.56))
}

function findGlideHome(moment: SceneMoment): GlideHome {
  const { width, height, button } = moment
  const size = findBearSize(moment)
  const lowestY = height - 12
  const highestY = Math.min(BEAR_HEIGHT * size, lowestY)

  return {
    from: { x: -60 * size, y: height * 0.72 },
    bend: { x: button.x - width * 0.12, y: height * 0.78 },
    to: {
      x: button.x - 46 * size,
      y: keepBetween(button.y + 66, highestY, lowestY),
    },
  }
}

function findBearForDay(seconds: number, moment: SceneMoment): SkatingBear {
  const cut = listCutPoints(moment)
  const size = findBearSize(moment)

  if (seconds < LEAP_LANDS) {
    const share = readShare(seconds, 0.02, LEAP_LANDS)
    const peeking = peekOut(moment)
    const landing = findOnCut(cut, NEAR_END)
    const spinning = smoothen(readShare(share, 0.1, 0.94)) * Math.PI * 5
    const reaching = Math.cos(share * Math.PI * 4) * readShare(share, 0, 0.2)

    return {
      pose: {
        ...hop({
          from: peeking,
          to: landing,
          highest: 128,
          share,
          size: mix(peeking.size, size, slowDown(readShare(share, 0, 0.3))),
          largestSize: size,
        }),
        facing: Math.cos(spinning),
        lean: 0,
        spread: readShare(share, 0, 0.1) * (0.5 - 0.5 * reaching),
        tuck: 0,
        scarf: mix(0.2, 1, readShare(share, 0, 0.2)),
      },
      isBehindButton: share < 0.14,
      cutShare: 1,
    }
  }

  if (seconds < SEAM_CLOSED) {
    const skated = readShare(seconds, LEAP_LANDS + 0.06, SEAM_CLOSED)
    const share = mix(NEAR_END, NEAR_START, smoothen(skated))
    const now = findOnCut(cut, share)
    const facing = findFacing(now, findOnCut(cut, share - 0.01))

    return {
      pose: {
        ...now,
        size,
        facing,
        lean: 8 * readShare(skated, 0, 0.2) * (1 - readShare(skated, 0.9, 1)),
        spread: 1 - 0.6 * Math.sin(skated * Math.PI * 2) ** 2,
        tuck: Math.sin(readShare(seconds, LEAP_LANDS, 0.94) * Math.PI),
        scarf: 1,
      },
      isBehindButton: false,
      cutShare: share,
    }
  }

  const share = readShare(seconds, SEAM_CLOSED, BACK_IN_BUTTON.day)
  const from = findOnCut(cut, NEAR_START)

  return {
    pose: {
      ...hop({
        from,
        to: findInside(moment),
        highest: 54,
        share,
        size: mix(size, SIZE_IN_BUTTON, share * share),
        largestSize: size,
      }),
      facing: -1,
      lean: 0,
      spread: 1 - share,
      tuck: 0,
      scarf: 1,
    },
    isBehindButton: share > 0.6,
    cutShare: NEAR_START * (1 - readShare(share, 0, 0.2)),
  }
}

function findInside({ button }: SceneScreen): Point {
  return { x: button.x, y: button.y + FOOT_IN_BUTTON }
}

// Over the button, or beside it where the page has no room above.
function peekOut({ button, promise }: SceneMoment): Point & { size: number } {
  const size = SIZE_IN_BUTTON + 0.5 * promise.calm
  const tooHigh = readShare(button.y, 62, 40) * promise.calm

  return {
    x: button.x - 30 * tooHigh,
    y: button.y + FOOT_IN_BUTTON - 3 * promise.calm + 24 * tooHigh,
    size,
  }
}

// Under the top of the page it hops lower and grows later, so its head stays in
// the picture.
function hop({ from, to, highest, share, size, largestSize }: Hop) {
  const { x, y } = mixPoints(from, to, share)
  const roomAbove = (from.y + to.y) / 2 - BEAR_HEIGHT * largestSize
  const height = keepBetween(roomAbove, 14, highest)
  const footY = y - 4 * height * share * (1 - share)

  return { x, y: footY, size: Math.min(size, footY / BEAR_HEIGHT) }
}

// Where the curve turns, the bear turns quickly, too.
function findFacing(now: Point, next: Point): number {
  const across = next.x - now.x
  const travelled = Math.hypot(across, next.y - now.y) || 1

  return keepBetween((-across / travelled) * 5, -1, 1)
}
