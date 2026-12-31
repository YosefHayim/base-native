import { keepBetween } from '../device/keep-between'
import {
  drawEye,
  drawTaperedLimb,
  type Figure,
  placeFigure,
} from './figure-parts'
import { followCurve, mix, writePoint } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

export interface CatPose {
  figure: Figure
  look: Point
  // 0 is closed, 1 open, more is surprised.
  open: number
  // She plays with her left paw, -1, or with her right one, 1.
  pawSide: number
  // Everything below is measured from the middle between her feet.
  paw: Point
  tailBend: Point
  tailTip: Point
}

export interface CatParts {
  tail: SceneShape[]
  body: SceneShape[]
  head: SceneShape[]
  paw: SceneShape[]
}

interface LimbCurve {
  from: Point
  bend: Point
  to: Point
  startWidth: number
  endWidth: number
}

export const CAT_SIZE_ON_PHONE = 1.25

const LINE = 1.5
const LIMB_STEPS = 16
const THINNEST_LINE_SIZE = 0.6
const NOSE_COLOR = '#d4683f'
const EYES_CLOSED = 0.35

const INKED = { stroke: 'ink', strokeWidth: LINE } as const
const PAPER_LIKE = { ...INKED, fill: 'page' } as const

const BODY = 'M-7 -38C-17 -28 -21 -12 -18 4H18C21 -12 17 -28 7 -38Z'
const HEAD =
  'M-14.5 -56C-15.5 -61 -15.4 -66 -14.4 -69.5C-10.4 -68 -7.4 -65.6 -5.4 -62.6C-2 -63.6 2 -63.6 5.4 -62.6C7.4 -65.6 10.4 -68 14.4 -69.5C15.4 -66 15.5 -61 14.5 -56C18.4 -51 18.6 -43 14 -38.6C10.4 -35.2 5.4 -33.8 0 -33.8C-5.4 -33.8 -10.4 -35.2 -14 -38.6C-18.6 -43 -18.4 -51 -14.5 -56Z'

// The parts come one by one, because the button stands between them.
export function drawCat(pose: CatPose): CatParts {
  const { figure, paw, pawSide, tailBend, tailTip } = pose
  const otherLeg = `M${writePoint({ x: -6 * pawSide, y: -1 })}V-13`

  const tail = drawLimb({
    from: { x: 13, y: -2 },
    bend: tailBend,
    to: tailTip,
    startWidth: 9,
    endWidth: 6.5,
  })
  const arm = drawLimb({
    from: { x: 7 * pawSide, y: -22 },
    bend: { x: mix(12 * pawSide, paw.x, 0.4), y: mix(-18, paw.y, 0.6) - 2 },
    to: paw,
    startWidth: 9,
    endWidth: 9,
  })

  return {
    tail: place([{ path: tail, ...PAPER_LIKE }], figure),
    body: place(
      [
        { path: BODY, ...PAPER_LIKE },
        { path: otherLeg, ...INKED },
      ],
      figure,
    ),
    head: place(drawHead(pose), figure),
    paw: place([{ path: arm, ...PAPER_LIKE }], figure),
  }
}

function drawHead({ look, open }: CatPose): SceneShape[] {
  // The face slides over the head, so the head seems to turn.
  const face = { x: look.x * 2.6, y: look.y * 2 }
  const eye = { size: 3, look, open, ink: 'ink', glint: 'page' } as const
  let smile = 2

  if (open < EYES_CLOSED) {
    smile = 3
  }

  function onFace(x: number, y: number): string {
    return writePoint({ x: face.x + x, y: face.y + y })
  }

  const nose = `M${onFace(-1.8, -43.4)}L${onFace(1.8, -43.4)}L${onFace(0, -41.4)}Z`
  const mouth = [
    `M${onFace(-4, -40.2)}Q${onFace(-2, -40.2 + smile)} ${onFace(0, -40.6)}`,
    `Q${onFace(2, -40.2 + smile)} ${onFace(4, -40.2)}`,
  ].join('')
  const whiskers = [
    `M${onFace(-13, -43)}L${onFace(-23, -44.6)}`,
    `M${onFace(-13, -40)}L${onFace(-22, -38.6)}`,
    `M${onFace(13, -43)}L${onFace(23, -44.6)}`,
    `M${onFace(13, -40)}L${onFace(22, -38.6)}`,
  ].join('')

  return [
    { path: HEAD, ...PAPER_LIKE },
    ...drawEye({ ...eye, x: -7 + face.x, y: -48.6 + face.y }),
    ...drawEye({ ...eye, x: 7 + face.x, y: -48.6 + face.y }),
    { path: nose, fill: NOSE_COLOR, stroke: NOSE_COLOR, strokeWidth: LINE },
    { path: mouth, ...INKED },
    { path: whiskers, ...INKED },
  ]
}

function drawLimb({ from, bend, to, startWidth, endWidth }: LimbCurve) {
  const middleLine = [...Array(LIMB_STEPS + 1).keys()].map(
    function placeStep(step) {
      return followCurve({ from, bend, to }, step / LIMB_STEPS)
    },
  )

  return drawTaperedLimb({ middleLine, startWidth, endWidth })
}

// A line grows with the cat, but on a phone it's 1.5 wide like any other.
function place(shapes: readonly SceneShape[], figure: Figure): SceneShape[] {
  const lineSize = keepBetween(
    figure.size,
    THINNEST_LINE_SIZE,
    CAT_SIZE_ON_PHONE,
  )
  const strokeWidth = LINE / lineSize

  return placeFigure(shapes, figure).map(function keepLineThin(shape) {
    return { ...shape, strokeWidth }
  })
}
