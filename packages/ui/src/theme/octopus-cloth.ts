import { keepBetween } from '../device/keep-between'
import { FULL_TURN } from '../motion/angles'
import { mix, mixPoints, smoothen, writePoint } from './scene-motion'
import type { Point } from './spread-outlines'
import type {
  PageCut,
  SceneScreen,
  SceneShape,
} from './theme-scene/theme-scene'

// The hem between two arms, clockwise.
interface HemPart {
  firstStep: number
  steps: number
  // How much of the page is left at both arms: 1 is flat, 0 is all pulled in.
  left: number
  leftAtEnd: number
}

// The edge of the page is walked clockwise in small steps, 50 on every side,
// starting in the upper left corner.
const STEPS_ON_SIDE = 50
const STEPS_AROUND = STEPS_ON_SIDE * 4

// Where the eight arms hold the edge. Never in a corner and never evenly: a page
// held by its corners looks like a wing.
const GRIP_STEPS = [13, 36, 67, 86, 111, 136, 163, 187]

// Between two arms the hem hangs out, and it's tucked in once in the middle.
// Both are compared with the distance of the arms.
const HANGING_OUT = 0.24
const FOLD_HEIGHT = 0.18

// Compared with the way across the screen.
const BUNDLE_RADIUS = 0.24

const LINE = 1.5
const CREASE = '#101012'

export function findGripPlace(
  position: number,
  pageLeft: number,
  screen: SceneScreen,
): Point {
  return pullHem(readGripStep(position), pageLeft, screen)
}

// The page as a cloth, with its own share that is left at every arm.
export function cutCloth(
  pageLeftAtArms: readonly number[],
  screen: SceneScreen,
): PageCut {
  const hemParts = listHemParts(pageLeftAtArms)

  const outline = hemParts.flatMap(function walkAlong(hemPart) {
    return [...Array(hemPart.steps).keys()].map(function placeStep(step) {
      return findHem(hemPart, step / hemPart.steps, screen)
    })
  })

  return {
    kind: 'cut',
    outline,
    phoneCut: { kind: 'box', box: findBoxInside(outline, screen) },
  }
}

// Every tuck of the hem goes on into the cloth: a long line at an arm, a short
// one between two arms.
export function drawCreases(
  pageLeftAtArms: readonly number[],
  screen: SceneScreen,
): SceneShape[] {
  return listHemParts(pageLeftAtArms).flatMap(function drawBoth(hemPart) {
    return [
      drawCrease(hemPart, { share: 0, length: 0.5 }, screen),
      drawCrease(hemPart, { share: 0.5, length: 0.34 }, screen),
    ]
  })
}

function drawCrease(
  hemPart: HemPart,
  { share, length }: { share: number; length: number },
  screen: SceneScreen,
): SceneShape {
  const pageLeft = mix(hemPart.left, hemPart.leftAtEnd, share)
  const hem = findHem(hemPart, share, screen)
  const end = mixPoints(hem, screen.button, length)
  const middle = mixPoints(hem, end, 0.5)
  const bend = {
    x: middle.x + (end.y - hem.y) * 0.16,
    y: middle.y - (end.x - hem.x) * 0.16,
  }
  const fadingAway = smoothen(keepBetween(pageLeft * 5, 0, 1))

  return {
    path: `M${writePoint(hem)}Q${writePoint(bend)} ${writePoint(end)}`,
    stroke: CREASE,
    strokeWidth: LINE,
    opacity: 0.26 * findCrumpled(pageLeft) * fadingAway,
  }
}

function readGripStep(position: number): number {
  return GRIP_STEPS[position] ?? 0
}

function listHemParts(pageLeftAtArms: readonly number[]): HemPart[] {
  return GRIP_STEPS.map(function describePart(gripStep, position) {
    const nextPosition = (position + 1) % GRIP_STEPS.length
    const steps = readGripStep(nextPosition) - gripStep

    return {
      firstStep: gripStep,
      steps: (steps + STEPS_AROUND) % STEPS_AROUND,
      left: pageLeftAtArms[position] ?? 1,
      leftAtEnd: pageLeftAtArms[nextPosition] ?? 1,
    }
  })
}

// A flat page isn't crumpled, and one that is spread too far isn't either.
function findCrumpled(pageLeft: number): number {
  return smoothen(keepBetween((1 - pageLeft) * 3, 0, 1))
}

// While the page is flat, the hem is the edge of the screen. The more it's pulled
// in, the more it hangs in two round folds between the arms.
function findHem(
  { firstStep, steps, left, leftAtEnd }: HemPart,
  share: number,
  screen: SceneScreen,
): Point {
  const { button } = screen
  const pageLeft = mix(left, leftAtEnd, smoothen(share))
  const onEdge = pullHem(firstStep + steps * share, pageLeft, screen)

  const start = readRay(button, pullHem(firstStep, left, screen))
  const end = readRay(button, pullHem(firstStep + steps, leftAtEnd, screen))
  const { length, angle } = readRay(button, onEdge)

  if (share == 0 || Math.min(length, start.length, end.length) < 0.1) {
    return onEdge
  }

  // A straight line from arm to arm, seen from the button.
  const angleBetween = turnClockwise(end.angle - start.angle)
  const angleSoFar = turnClockwise(angle - start.angle)
  const turned = keepBetween(angleSoFar / angleBetween, 0, 1)
  const lengthOnLine = 1 / mix(1 / start.length, 1 / end.length, turned)

  const armsApart = Math.min(angleBetween, 1)
  const hangingOut = HANGING_OUT * Math.sin(turned * Math.PI)
  const fold = FOLD_HEIGHT * Math.abs(Math.sin(turned * Math.PI * 2))
  const lengthInFolds = lengthOnLine * (1 + armsApart * (hangingOut + fold))

  // Always along the same ray, so the hem never runs over itself.
  const hemLength = mix(length, lengthInFolds, findCrumpled(pageLeft))

  return {
    x: button.x + Math.cos(angle) * hemLength,
    y: button.y + Math.sin(angle) * hemLength,
  }
}

function readRay(from: Point, to: Point) {
  const across = to.x - from.x
  const down = to.y - from.y

  return { length: Math.hypot(across, down), angle: Math.atan2(down, across) }
}

// The same angle, from 0 up to one full turn.
function turnClockwise(angle: number): number {
  return (angle + FULL_TURN * 2) % FULL_TURN
}

// Far places come in faster than near ones, so the page becomes a round bundle.
function pullHem(step: number, pageLeft: number, screen: SceneScreen): Point {
  const { button, width, height } = screen
  const edge = findOnScreenEdge(step, screen)
  const distance = Math.hypot(edge.x - button.x, edge.y - button.y)
  const bundleRadius = Math.hypot(width, height) * BUNDLE_RADIUS
  const pulledIn = keepBetween(1 - pageLeft, 0, 1)
  const squeezed = 1 + (pulledIn * distance) / bundleRadius

  return mixPoints(button, edge, pageLeft / squeezed)
}

function findOnScreenEdge(step: number, { width, height }: SceneScreen): Point {
  const corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ]
  const side = Math.floor(step / STEPS_ON_SIDE) % 4
  const start = corners[side] ?? { x: 0, y: 0 }
  const end = corners[(side + 1) % 4] ?? start

  return mixPoints(start, end, (step % STEPS_ON_SIDE) / STEPS_ON_SIDE)
}

// The largest smaller screen around the button that lies inside the cloth.
function findBoxInside(
  outline: readonly Point[],
  { width, height, button }: SceneScreen,
) {
  // At least one pixel, for a button that touches the edge of the screen.
  const roomBefore = Math.max(button.x, 1)
  const roomAfter = Math.max(width - button.x, 1)
  const roomAbove = Math.max(button.y, 1)
  const roomBelow = Math.max(height - button.y, 1)

  const shares = outline.map(function measure({ x, y }) {
    return Math.max(
      (button.x - x) / roomBefore,
      (x - button.x) / roomAfter,
      (button.y - y) / roomAbove,
      (y - button.y) / roomBelow,
    )
  })
  const share = keepBetween(Math.min(...shares), 0, 1)

  return {
    left: button.x * (1 - share),
    top: button.y * (1 - share),
    width: width * share,
    height: height * share,
  }
}
