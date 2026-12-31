import { keepBetween } from '../device/keep-between'
import { CAT_SIZE_ON_PHONE, type CatPose } from './cat-figure'
import { type Figure, findDrawingSize } from './figure-parts'
import {
  followCurve,
  mix,
  mixPoints,
  readShare,
  readTrack,
  shake,
  smoothen,
  type Track,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneMoment, SceneScreen } from './theme-scene/theme-scene'

interface TailTracks {
  tailX: Track
  tailY: Track
  tailBendX: Track
  tailBendY: Track
}

interface CatStory extends TailTracks {
  out: Track
  lift: Track
  high: Track
  lean: Track
  lookX: Track
  lookY: Track
  open: Track
  // Paw and tail are measured from the button while they reach for it.
  pawReaches: Track
  pawX: Track
  pawY: Track
  tailReaches: Track
}

// The sun or the moon on its way.
export interface FlyingSign extends Point {
  // 0 is the sun, 1 the moon.
  turned: number
  size: number
  rotation: number
}

interface CatPlace extends Point {
  size: number
  // 0 is behind the button, 1 next to it.
  beside: number
}

export const SIGN_LEAVES = 0.36
export const SIGN_IN_WATER = 0.62
export const MOON_HOME = 1.3
export const SUN_ON_HEAD = 1.14
export const SUN_HOME = 1.86

export const PUSH_STARTS = 0.31
const PUSHED_ASIDE = 20
const FALLS_ASIDE = 46

const SIZE_IN_BUTTON = 0.32
const EARS_ABOVE_FEET = 72
const TOP_OF_HEAD = -62
const SUN_OVER_HEAD = 12
const FEET_OVER_BUTTON = 9
const PEEKS_OUT = 0.56
const LEFT_PAW_AT_REST = { x: -8, y: -1 }
const RIGHT_PAW_AT_REST = { x: 8, y: -1 }

const CAT_AT_NIGHTFALL: CatStory = {
  out: [
    [0.02, 0],
    [0.2, 1, 'overshoot'],
    [1.62, 1],
    [1.86, 0],
  ],
  lift: [
    [0.9, 0],
    [1, 6, 'slow-down'],
    [1.12, 0, 'speed-up'],
  ],
  high: [
    [0.16, 1],
    [0.34, 0.95],
    [0.5, 1],
    [0.86, 0.92],
    [0.96, 1.1],
    [1.1, 1],
    [1.17, 0.88],
    [1.3, 1],
  ],
  lean: [
    [0.18, 0],
    [0.32, -8],
    [0.42, -10],
    [0.62, -7],
    [0.88, -5],
    [0.98, 4],
    [1.2, 0],
  ],
  lookX: [
    [0.4, 0],
    [0.48, -0.8],
    [0.88, -0.8],
    [0.98, 0],
    [1.14, -0.5],
    [1.32, 0],
  ],
  lookY: [
    [0, 0],
    [0.16, 0.2],
    [0.4, 0.2],
    [0.48, 1],
    [0.88, 1],
    [0.98, 0.6],
    [1.32, 0.6],
    [1.42, 0],
  ],
  open: [
    [0.14, 1],
    [0.24, 0.72],
    [0.44, 0.72],
    [0.56, 1.05],
    [0.9, 1.3],
    [1.12, 1.3],
    [1.36, 1],
    [1.42, 0.2, 'even'],
  ],
  pawReaches: [
    [0.18, 0],
    [0.27, 1],
    [0.46, 1],
    [0.62, 0],
  ],
  pawX: [
    [0.18, -8],
    [0.27, -4],
    [PUSH_STARTS, 5],
    [SIGN_LEAVES, -20],
    [0.46, -26],
    [0.62, -8],
  ],
  pawY: [
    [0.18, -10],
    [0.27, -25],
    [PUSH_STARTS, -3],
    [SIGN_LEAVES, -1],
    [0.46, -11],
    [0.62, -10],
  ],
  tailReaches: [[0, 0]],
  tailX: [
    [0.16, 25],
    [0.36, 30],
    [0.6, 24],
    [0.88, 29],
    [0.98, 24],
    [1.2, 28],
    [1.5, 24],
  ],
  tailY: [
    [0.16, -22],
    [0.36, -28],
    [0.6, -20],
    [0.88, -26],
    [0.98, -58],
    [1.12, -52],
    [1.3, -22],
  ],
  tailBendX: [[0, 34]],
  tailBendY: [[0, 6]],
}

const CAT_AT_DAYBREAK: CatStory = {
  out: [
    [0.02, 0],
    [0.2, 1, 'overshoot'],
    [1.58, 1],
    [1.82, 0],
  ],
  lift: [[0, 0]],
  high: [
    [0.44, 1],
    [0.62, 0.94],
    [0.8, 1.03],
    [SUN_ON_HEAD - 0.02, 1.05],
    [SUN_ON_HEAD + 0.06, 0.8],
    [SUN_ON_HEAD + 0.2, 1.04],
    [1.44, 1],
  ],
  lean: [
    [0.16, 0],
    [0.26, 7],
    [0.44, 7],
    [0.6, -7],
    [0.76, -6],
    [0.94, 0],
  ],
  lookX: [
    [0.12, 0],
    [0.2, 1],
    [0.46, 1],
    [0.56, -0.8],
    [0.76, -0.8],
    [0.96, -0.5],
    [SUN_ON_HEAD, 0],
  ],
  lookY: [
    [0.12, 0],
    [0.2, -0.8],
    [0.46, -0.8],
    [0.56, 1],
    [0.76, 1],
    [0.96, -1],
    [1.44, -1],
    [1.54, 0],
  ],
  open: [
    [0.14, 1],
    [0.2, 0.8],
    [0.44, 0.8],
    [0.56, 1.2],
    [SUN_ON_HEAD, 1.25],
    [SUN_ON_HEAD + 0.02, 0.2, 'even'],
    [1.24, 0.2],
    [1.28, 1.15, 'even'],
    [1.48, 1.1],
    [1.52, 0.2, 'even'],
  ],
  pawReaches: [[0, 0]],
  pawX: [[0, -8]],
  pawY: [[0, -10]],
  tailReaches: [
    [0.2, 0],
    [0.27, 1],
    [0.55, 1],
    [0.66, 0],
  ],
  tailX: [
    [0.12, 25],
    [0.2, 31],
    [0.25, 40, 'even'],
    [0.3, 24, 'even'],
    [SIGN_LEAVES, -16, 'even'],
    [0.45, -27, 'slow-down'],
    [0.55, 26],
    [0.6, 40, 'even'],
    [0.68, 25],
  ],
  tailY: [
    [0.12, -22],
    [0.2, -30],
    [0.25, 6, 'even'],
    [0.3, 29, 'even'],
    [SIGN_LEAVES, 13, 'even'],
    [0.45, 0, 'slow-down'],
    [0.55, 28],
    [0.6, 6, 'even'],
    [0.68, -22],
  ],
  tailBendX: [
    [0.2, 34],
    [0.25, 28],
    [0.3, 27],
    [SIGN_LEAVES, 20],
    [0.45, 17],
    [0.55, 27],
    [0.6, 28],
    [0.68, 34],
  ],
  tailBendY: [
    [0.2, 6],
    [0.25, 0],
    [0.3, 12],
    [SIGN_LEAVES, 36],
    [0.45, 38],
    [0.5, 34],
    [0.55, 12],
    [0.6, 0],
    [0.68, 6],
  ],
}

// Next to the button her tail comes from above, so it doesn't cross her face.
const TAIL_FROM_ABOVE: TailTracks = {
  tailX: [
    [0.2, 2],
    [0.27, 10],
    [PUSH_STARTS, 6],
    [SIGN_LEAVES, -1, 'even'],
    [0.45, -12, 'slow-down'],
    [0.62, -8],
  ],
  tailY: [
    [0.2, 0],
    [0.27, -22],
    [PUSH_STARTS, -10],
    [SIGN_LEAVES, 16, 'even'],
    [0.45, 34, 'slow-down'],
    [0.62, 40],
  ],
  tailBendX: [[0, 16]],
  tailBendY: [[0, 44]],
}

// The place where the sun and the moon fall into the night.
export function findSplash(screen: SceneScreen): number {
  const { beside } = findCatPlace(screen)

  return findPushedSign(screen).x - FALLS_ASIDE * (1 - beside)
}

// Next to the button she pushes the sign down, away from herself.
function findPushedSign(screen: SceneScreen): Point {
  const { beside } = findCatPlace(screen)

  return {
    x: screen.button.x - mix(PUSHED_ASIDE, 2, beside),
    y: screen.button.y + PUSHED_ASIDE * beside,
  }
}

// How far the cat has come out of the button, from 0 to 1.
export function readCatOut(seconds: number, moment: SceneMoment): number {
  const out = readTrack(pickStory(moment).out, seconds)

  return Math.max(out, PEEKS_OUT * moment.promise.calm)
}

export function findCat(seconds: number, moment: SceneMoment): CatPose {
  const story = pickStory(moment)
  const figure = standCat(seconds, moment)
  const { beside } = findCatPlace(moment)
  const pawSide = 2 * beside - 1

  return {
    figure,
    look: {
      x: readTrack(story.lookX, seconds) * -pawSide,
      y: readTrack(story.lookY, seconds),
    },
    open: readTrack(story.open, seconds),
    pawSide,
    paw: findPaw(seconds, moment, figure),
    ...findTail(seconds, moment, figure),
  }
}

function findPaw(seconds: number, moment: SceneMoment, figure: Figure): Point {
  const { button } = moment
  const { pawX, pawY, pawReaches } = pickStory(moment)
  const { beside } = findCatPlace(moment)

  const pushedSign = findPushedSign(moment)
  const pushed = readShare(seconds, PUSH_STARTS, SIGN_LEAVES)
  const reachingPaw = {
    x: button.x + readTrack(pawX, seconds),
    y: button.y + readTrack(pawY, seconds),
  }

  // The track is made for a push to the side. Next to the button it goes down.
  const pawAtSign = {
    x: reachingPaw.x + pushed * (pushedSign.x - button.x + PUSHED_ASIDE),
    y: reachingPaw.y + pushed * (pushedSign.y - button.y),
  }
  const pawAtRest = mixPoints(LEFT_PAW_AT_REST, RIGHT_PAW_AT_REST, beside)

  return mixPoints(
    pawAtRest,
    findInCat(pawAtSign, figure),
    readTrack(pawReaches, seconds),
  )
}

function findTail(
  seconds: number,
  moment: SceneMoment,
  figure: Figure,
): Pick<CatPose, 'tailTip' | 'tailBend'> {
  const { button } = moment
  const { tailReaches, ...tail } = pickStory(moment)
  const { beside } = findCatPlace(moment)
  const fromBelow = readTail(tail, seconds)
  const fromAbove = readTail(TAIL_FROM_ABOVE, seconds)
  const reaches = readTrack(tailReaches, seconds)

  function reachForButton(below: Point, above: Point): Point {
    const besideButton = mixPoints(
      { x: below.x, y: below.y - FEET_OVER_BUTTON },
      above,
      beside,
    )
    const onScreen = {
      x: button.x + besideButton.x,
      y: button.y + besideButton.y,
    }

    return mixPoints(below, findInCat(onScreen, figure), reaches)
  }

  return {
    tailTip: reachForButton(fromBelow.tip, fromAbove.tip),
    tailBend: reachForButton(fromBelow.bend, fromAbove.bend),
  }
}

function readTail(
  { tailX, tailY, tailBendX, tailBendY }: TailTracks,
  seconds: number,
): { tip: Point; bend: Point } {
  return {
    tip: { x: readTrack(tailX, seconds), y: readTrack(tailY, seconds) },
    bend: {
      x: readTrack(tailBendX, seconds),
      y: readTrack(tailBendY, seconds),
    },
  }
}

export function isPawBeforeButton(
  seconds: number,
  { isGettingDark }: SceneMoment,
): boolean {
  return isGettingDark && seconds > 0.18 && seconds < 0.62
}

export function isTailBeforeButton(
  seconds: number,
  { isGettingDark }: SceneMoment,
): boolean {
  return isGettingDark == false && seconds > 0.25 && seconds < 0.58
}

function pickStory({ isGettingDark }: SceneMoment): CatStory {
  if (isGettingDark) {
    return CAT_AT_NIGHTFALL
  }

  return CAT_AT_DAYBREAK
}

function standCat(seconds: number, moment: SceneMoment): Figure {
  const { button } = moment
  const story = pickStory(moment)
  const out = readCatOut(seconds, moment)
  const place = findCatPlace(moment)
  const high = readTrack(story.high, seconds)

  return {
    // She steps aside first, so the button never hides her face.
    x: mix(button.x, place.x, keepBetween(out * 1.3, 0, 1)),
    y: mix(button.y + 10, place.y, out) - readTrack(story.lift, seconds),
    size: mix(SIZE_IN_BUTTON, place.size, out),
    lean: readTrack(story.lean, seconds) * (1 - 2 * place.beside),
    high,
    wide: 1 + (1 - high) * 0.6,
  }
}

// She stands behind the button. Under the top of the page there is no room for
// her head, so there she stands next to it.
function findCatPlace(screen: SceneScreen): CatPlace {
  const { button } = screen
  const largestSize = CAT_SIZE_ON_PHONE * findDrawingSize(screen)
  const roomForSun = 20
  const sizeWithRoom = (button.y - roomForSun) / (EARS_ABOVE_FEET + 12)
  const beside = smoothen(readShare(sizeWithRoom, 1, 0.85))
  const sizeBehind = keepBetween(sizeWithRoom, 1, largestSize)
  const size = mix(sizeBehind, largestSize, beside)
  const feetWithRoom = roomForSun + (EARS_ABOVE_FEET + 12) * size

  return {
    size,
    beside,
    x: button.x - (22 + 26 * size) * beside,
    y: mix(
      button.y - FEET_OVER_BUTTON,
      Math.max(button.y + 16, feetWithRoom - FEET_OVER_BUTTON),
      beside,
    ),
  }
}

function findInCat(point: Point, figure: Figure): Point {
  const { size, wide, high, lean } = figure
  const angle = (lean * Math.PI) / 180
  const across = point.x - figure.x
  const down = point.y - figure.y

  return {
    x: (across * Math.cos(angle) + down * Math.sin(angle)) / (size * wide),
    y: (down * Math.cos(angle) - across * Math.sin(angle)) / (size * high),
  }
}

// The sun and the moon

// Null while the sign rests in the button.
export function findFlyingSign(
  seconds: number,
  moment: SceneMoment,
): FlyingSign | null {
  const { button, isGettingDark } = moment
  const oldSign = Number(isGettingDark == false)

  if (seconds <= PUSH_STARTS) {
    return null
  }

  if (seconds < SIGN_LEAVES) {
    const pushed = readShare(seconds, PUSH_STARTS, SIGN_LEAVES)

    return {
      ...mixPoints(button, findPushedSign(moment), pushed),
      turned: oldSign,
      size: 1,
      rotation: -90 * pushed,
    }
  }

  if (seconds < SIGN_IN_WATER) {
    const fallen = readShare(seconds, SIGN_LEAVES, SIGN_IN_WATER)

    // On a wide screen it comes closer, or it would get lost.
    const closer = 0.5 * keepBetween(moment.width / 390, 1, 2.4)
    const pushedSign = findPushedSign(moment)

    return {
      x: mix(pushedSign.x, findSplash(moment), fallen),
      y: mix(pushedSign.y, moment.height + 14, fallen * fallen),
      turned: oldSign,
      size: 1 + closer * Math.sin(fallen * Math.PI),
      rotation: -90 - 900 * (seconds - SIGN_LEAVES),
    }
  }

  if (isGettingDark) {
    return floatMoon(seconds, moment)
  }

  return throwSunUp(seconds, moment)
}

// What fell into the water as the sun comes up again as the moon.
function floatMoon(seconds: number, moment: SceneMoment): FlyingSign | null {
  if (seconds >= MOON_HOME) {
    return null
  }

  const { button, width, height } = moment
  const floated = readShare(seconds, 0.8, MOON_HOME)
  const from = { x: findSplash(moment), y: height + 20 }
  const bend = { x: button.x - width * 0.6, y: mix(button.y, height, 0.4) }

  return {
    ...followCurve({ from, bend, to: button }, smoothen(floated)),
    turned: 1,
    size: 1 + 0.6 * (1 - floated),
    rotation: -120 * (1 - floated),
  }
}

// The sun jumps out of the water, lands on her head and drops into the button.
function throwSunUp(seconds: number, moment: SceneMoment): FlyingSign | null {
  if (seconds >= SUN_HOME) {
    return null
  }

  const { button, height } = moment
  const flown = readShare(seconds, 0.7, SUN_ON_HEAD)
  const cat = standCat(Math.max(seconds, SUN_ON_HEAD), moment)
  const headTop = {
    x: cat.x,
    y: cat.y + (TOP_OF_HEAD * cat.high - SUN_OVER_HEAD) * cat.size,
  }
  const sign = { turned: 0, rotation: 540 * flown }

  if (seconds < SUN_ON_HEAD) {
    const risen = 1 - (1 - readShare(flown, 0, 0.8)) ** 2.2
    const landing = readShare(flown, 0.8, 1) ** 2
    const highest = mix(height + 20, headTop.y - 1, risen)

    return {
      ...sign,
      x: mix(findSplash(moment), headTop.x, flown ** 3),
      y: mix(highest, headTop.y, landing),
      size: 1.35,
    }
  }

  const dropped = smoothen(readShare(seconds, 1.7, SUN_HOME))
  const bumped = shake({
    secondsSince: seconds - SUN_ON_HEAD,
    calming: 9,
    swingsPerSecond: 3.4,
  })
  const { x, y } = mixPoints(headTop, button, dropped)

  return {
    ...sign,
    x,
    y: y - 3 * Math.max(bumped, 0),
    size: 1.35 - 0.35 * readShare(seconds, 1.58, 1.8),
  }
}
