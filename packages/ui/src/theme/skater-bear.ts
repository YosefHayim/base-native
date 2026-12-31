import { keepBetween } from '../device/keep-between'
import {
  drawEye,
  drawTaperedLimb,
  FIGURE_LINE,
  placeFigure,
} from './figure-parts'
import {
  drawOval,
  followCurve,
  mix,
  mixPoints,
  round,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

export interface BearPose extends Point {
  size: number
  // 1 looks to the left, -1 to the right, 0 at us.
  facing: number
  // In degrees.
  lean: number
  // 0 stands with the arms down, 1 glides on one leg with the arms out.
  spread: number
  // How deep the body goes down into the knee.
  tuck: number
  // 0 hangs down, 1 flies behind.
  scarf: number
}

interface LimbCurve {
  from: Point
  bend: Point
  to: Point
  startWidth: number
  endWidth: number
}

export const BEAR_SIZE_ON_PHONE = 1.12

const LINE = FIGURE_LINE
const LIMB_STEPS = 14
const SMALLEST_SIZE = 0.6

// The bear is a paper cutout on both pages, so its colors never change.
const INK = '#101012'
const PAPER = '#ffffff'
const STEEL = '#85858c'
const SCARF = '#d4683f'

const INKED = { stroke: INK, strokeWidth: LINE } as const
const PAPER_LIKE = { ...INKED, fill: PAPER } as const

const STANDING_FOOT = { x: 0, y: -7 }
const TUCKED_DOWN = 5

const TRUNK =
  'M-1 -49C9 -49 17.5 -39 17.5 -28C17.5 -19 10 -14.5 1.5 -14.5C-8 -14.5 -14 -20 -14 -29C-14 -40 -9 -49 -1 -49Z'
const HEAD =
  'M-3 -72C5.5 -72 10.5 -66 10.5 -59C10.5 -51 4.5 -46.5 -4 -46.5C-10 -46.5 -14 -48.4 -18.4 -50.4C-22 -52 -22 -57.4 -18 -58.6C-15.6 -59.4 -14.8 -60.6 -14.2 -63.4C-13 -68.8 -9 -72 -3 -72Z'
const NOSE =
  'M-20.4 -57.4Q-18 -59.6 -16.4 -57.6Q-17 -55 -19.4 -55.4Q-21 -56 -20.4 -57.4Z'
const MOUTH = 'M-15.4 -51.4Q-13 -50.2 -11 -52'
const SCARF_AROUND_NECK = 'M-9.6 -45.2Q-1 -42.4 7.4 -46.6'
const BLADE = 'M-7 6.2H6.6M-9.4 4.6Q-9 6.2 -7 6.2M-3.6 3V6M3.4 3V6'
const BOOT = 'M-8.4 3C-8.4 -0.8 -4.6 -1 -4.4 -4.6H5V3Z'

// The blade of the standing skate touches the ice at x and y of the pose.
export function drawBear(pose: BearPose): SceneShape[] {
  const { spread, tuck, scarf } = pose

  function lower({ x, y }: Point): Point {
    return { x, y: y + TUCKED_DOWN * tuck }
  }

  const freeFoot = lower(mixPoints({ x: 9, y: -7 }, { x: 33, y: -27 }, spread))
  const freeLeg = drawLimb({
    from: lower({ x: 5, y: -23 }),
    bend: lower(mixPoints({ x: 8, y: -14 }, { x: 18, y: -18 }, spread)),
    to: freeFoot,
    startWidth: 12,
    endWidth: 9.5,
  })
  const standingLeg = drawLimb({
    from: lower({ x: 2, y: -23 }),
    bend: { x: -2 - 4 * tuck, y: -15 + 2 * tuck },
    to: STANDING_FOOT,
    startWidth: 14,
    endWidth: 9.5,
  })
  const backArm = drawLimb({
    from: { x: 7, y: -40 },
    bend: { x: 15, y: -40 },
    to: mixPoints({ x: 14, y: -27 }, { x: 25, y: -49 }, spread),
    startWidth: 12,
    endWidth: 9.5,
  })
  const frontArm = drawLimb({
    from: { x: -6, y: -39 },
    bend: { x: -15, y: -36 },
    to: mixPoints({ x: -15, y: -27 }, { x: -29, y: -45 }, spread),
    startWidth: 12,
    endWidth: 9.5,
  })

  const body = `translate(0 ${round(TUCKED_DOWN * tuck)})`

  return [
    ...place([{ path: backArm, ...PAPER_LIKE }], pose, body),
    ...place([{ path: freeLeg, ...PAPER_LIKE }], pose, ''),
    ...drawSkate(freeFoot, -38 * spread, pose),
    ...place(
      [
        { path: drawOval({ x: 17.5, y: -24 }, 3.4, 3.4), ...PAPER_LIKE },
        { path: TRUNK, ...PAPER_LIKE },
      ],
      pose,
      body,
    ),
    ...place([{ path: standingLeg, ...PAPER_LIKE }], pose, ''),
    ...drawSkate(STANDING_FOOT, 0, pose),
    ...place(drawFlyingScarf(scarf), pose, body),
    ...place(drawHead(), pose, body),
    ...place([{ path: frontArm, ...PAPER_LIKE }], pose, body),
  ]
}

function drawHead(): SceneShape[] {
  const eyes = drawEye({
    x: -9.4,
    y: -60,
    size: 1.7,
    look: { x: -0.6, y: 0 },
    open: 1,
    ink: INK,
    glint: PAPER,
  })

  return [
    { path: drawOval({ x: -12, y: -69.5 }, 4.4, 4.4), ...PAPER_LIKE },
    { path: drawOval({ x: 6, y: -69 }, 4.4, 4.4), ...PAPER_LIKE },
    { path: HEAD, ...PAPER_LIKE },
    { path: NOSE, fill: INK },
    ...eyes,
    { path: MOUTH, ...INKED },
    { path: SCARF_AROUND_NECK, stroke: SCARF, strokeWidth: 6 },
  ]
}

function drawFlyingScarf(flying: number): SceneShape[] {
  const scarf = drawLimb({
    from: { x: 4, y: -47 },
    bend: { x: 15, y: mix(-42, -53, flying) },
    to: { x: mix(14, 32, flying), y: mix(-28, -49, flying) },
    startWidth: 6,
    endWidth: 7,
  })

  return [{ path: scarf, fill: SCARF, stroke: SCARF, strokeWidth: LINE }]
}

function drawSkate(foot: Point, turn: number, pose: BearPose): SceneShape[] {
  const onFoot = `translate(${writePoint(foot)}) rotate(${round(turn)})`

  return place(
    [
      { path: BLADE, stroke: STEEL, strokeWidth: LINE },
      { path: BOOT, ...PAPER_LIKE },
    ],
    pose,
    onFoot,
  )
}

function drawLimb({ from, bend, to, startWidth, endWidth }: LimbCurve) {
  const middleLine = [...Array(LIMB_STEPS + 1).keys()].map(
    function placeStep(step) {
      return followCurve({ from, bend, to }, step / LIMB_STEPS)
    },
  )

  return drawTaperedLimb({ middleLine, startWidth, endWidth })
}

function place(
  shapes: readonly SceneShape[],
  { x, y, size, facing, lean }: BearPose,
  inBear: string,
): SceneShape[] {
  const wide = findWidth(facing)
  const placed = placeFigure(shapes, { x, y, size, lean, wide, high: 1 })

  return placed.map(function placeInBear(shape) {
    const inPlace = {
      ...shape,
      transform: `${shape.transform} ${inBear}`.trim(),
    }

    // The scarf grows with the bear.
    if (shape.strokeWidth != LINE) {
      return inPlace
    }

    // A line grows with the bear, but on a phone it's 1.5 wide like any other.
    const lineSize = keepBetween(size, SMALLEST_SIZE, BEAR_SIZE_ON_PHONE)

    return { ...inPlace, strokeWidth: 1.5 / lineSize }
  })
}

// Seen from the front a bear is still a bear, never as thin as paper.
function findWidth(facing: number): number {
  const width = Math.max(Math.abs(facing), 0.56)

  if (facing < 0) {
    return -width
  }

  return width
}
