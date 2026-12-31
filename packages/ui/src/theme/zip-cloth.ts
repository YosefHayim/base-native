import { keepBetween } from '../device/keep-between'
import { followKeys, type MotionKeys } from './scene-keys'
import { mixPoints } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

// The straight line of the zip. It runs through the button and down to the left.
export interface Seam {
  through: Point
  down: Point
  toRight: Point
  // In degrees.
  tilt: number
  // From the button to the lower and to the upper edge of the page.
  wayDown: number
  wayUp: number
  // Where on this way the page begins and ends, also at its sides.
  clothStart: number
  clothEnd: number
  // Everything of the zip is a little larger on a large screen.
  size: number
}

export interface Zip {
  slider: Point
  // How far the slider is below the button, along the seam.
  pulled: number
  // How far each half is folded over, in degrees.
  opened: number
}

type ClothSide = 'left' | 'right'

// One half of the page: what still lies flat, and what is folded over.
export interface ClothHalf {
  side: ClothSide
  flat: Point[]
  lapel: Point[]
  // Looks away from the flat cloth, straight across the fold.
  outward: Point
}

const DOWN_FOR_EACH_STEP_LEFT = 542 / 172

// The slider: 0 is the button, 1 the lower edge of the page.
const SLIDER_DOWN: MotionKeys = [
  { at: 0.1, is: 0 },
  { at: 0.19, is: -0.023 },
  { at: 0.7, is: 1.06, speed: 3 },
  { at: 0.82, is: 1.34, speed: 1.6 },
]

// On its way up it gets stuck once.
const SLIDER_UP: MotionKeys = [
  { at: 0.05, is: 1.22, speed: -1.6 },
  { at: 0.46, is: 0.463, speed: -0.88 },
  { at: 0.51, is: 0.442 },
  { at: 0.57, is: 0.463 },
  { at: 0.63, is: 0.445 },
  { at: 0.88, is: -0.028 },
  { at: 1, is: 0 },
]

const FOLDED_AWAY = 116

const OPENING: MotionKeys = [
  { at: 0.2, is: 0 },
  { at: 0.62, is: 15, speed: 70 },
  { at: 1.08, is: FOLDED_AWAY, speed: 300 },
]

const CLOSING: MotionKeys = [
  { at: 0, is: FOLDED_AWAY, speed: -200 },
  { at: 0.4, is: 16, speed: -40 },
  { at: 0.63, is: 13 },
  { at: 0.86, is: 0 },
]

export function findSeam({ width, height, button }: SceneScreen): Seam {
  const length = Math.hypot(1, DOWN_FOR_EACH_STEP_LEFT)
  const down = { x: -1 / length, y: DOWN_FOR_EACH_STEP_LEFT / length }
  const wayDown = (height - button.y) / down.y
  const wayUp = button.y / down.y

  return {
    through: button,
    down,
    wayDown,
    wayUp,
    clothStart: -Math.min(wayUp, (width - button.x) * length),
    clothEnd: Math.min(wayDown, button.x * length),
    toRight: { x: down.y, y: -down.x },
    tilt: (Math.atan2(-down.x, down.y) * 180) / Math.PI,
    size: keepBetween(Math.sqrt(width * height) / 480, 1, 1.5),
  }
}

export function findZip(
  seconds: number,
  seam: Seam,
  { isGettingDark, height }: { isGettingDark: boolean; height: number },
): Zip {
  let sliderKeys = SLIDER_UP
  let openingKeys = CLOSING

  if (isGettingDark) {
    sliderKeys = SLIDER_DOWN
    openingKeys = OPENING
  }

  const sliderWay = followKeys(sliderKeys, seconds)
  const onPage = Math.min(sliderWay, 1) * seam.wayDown
  const belowPage = Math.max(sliderWay - 1, 0) * height * 0.88
  const pulled = onPage + belowPage

  return {
    pulled,
    slider: placeOnSeam(seam, pulled),
    opened: followKeys(openingKeys, seconds),
  }
}

export function placeOnSeam(seam: Seam, below: number, beside = 0): Point {
  const middle = moveTowards(seam.through, seam.down, below)

  return moveTowards(middle, seam.toRight, beside)
}

// The cloth above the slider folds over a line that runs through the slider.
export function foldCloth(
  side: ClothSide,
  { width, height, seam }: SceneScreen & { seam: Seam },
  zip: Zip,
): ClothHalf {
  const toCloth = readDirection(side)
  const awayFromCloth = {
    x: -seam.toRight.x * toCloth,
    y: -seam.toRight.y * toCloth,
  }
  const page = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ]
  const cloth = cutAlongLine(page, seam.through, awayFromCloth)
  const angle = (zip.opened * toCloth * Math.PI) / 180
  const outward = {
    x: awayFromCloth.x * Math.cos(angle) - awayFromCloth.y * Math.sin(angle),
    y: awayFromCloth.x * Math.sin(angle) + awayFromCloth.y * Math.cos(angle),
  }
  const inward = { x: -outward.x, y: -outward.y }
  const loose = cutAlongLine(cloth, zip.slider, inward)

  return {
    side,
    outward,
    flat: cutAlongLine(cloth, zip.slider, outward),
    lapel: loose.map(function foldOver(corner) {
      return mirrorOverFold(corner, zip.slider, outward)
    }),
  }
}

export function readDirection(side: ClothSide): 1 | -1 {
  if (side == 'right') {
    return 1
  }

  return -1
}

export function mirrorOverFold(
  point: Point,
  fold: Point,
  outward: Point,
): Point {
  const beyond = measureBeyond(point, fold, outward)

  return moveTowards(point, outward, -2 * beyond)
}

export function measureBeyond(
  point: Point,
  linePoint: Point,
  outward: Point,
): number {
  const acrossX = (point.x - linePoint.x) * outward.x
  const acrossY = (point.y - linePoint.y) * outward.y

  return acrossX + acrossY
}

export function moveTowards(
  { x, y }: Point,
  direction: Point,
  distance: number,
): Point {
  return { x: x + direction.x * distance, y: y + direction.y * distance }
}

// Keeps the part of a shape on the inner side of a line.
function cutAlongLine(
  corners: readonly Point[],
  linePoint: Point,
  outward: Point,
): Point[] {
  return corners.flatMap(function cutSide(corner, place) {
    const nextCorner = corners[(place + 1) % corners.length] ?? corner
    const beyond = measureBeyond(corner, linePoint, outward)
    const nextBeyond = measureBeyond(nextCorner, linePoint, outward)
    const kept: Point[] = []

    if (beyond <= 0) {
      kept.push(corner)
    }

    if (beyond * nextBeyond < 0) {
      const share = beyond / (beyond - nextBeyond)

      kept.push(mixPoints(corner, nextCorner, share))
    }

    return kept
  })
}
