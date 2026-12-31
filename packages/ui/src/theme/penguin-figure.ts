import { drawEye, drawTaperedLimb, FIGURE_LINE } from './figure-parts'
import { followCurve, mix, round } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

export interface PenguinPose {
  // -1 looks to the left, 1 to the right.
  look: number
  openEyes: number
  // The tips of the flippers. The near one is in front of the belly.
  nearHand: Point
  farHand: Point
}

const LINE = FIGURE_LINE
const STEPS_IN_FLIPPER = 14
const FEATHERS = '#101012'
const BELLY = '#ffffff'
const BOW_TIE = '#d4683f'
const FOLD = '#101012'

const FEET = 'M-15 0.5C-15 -4 -4 -4 -3 0.5ZM3 0.5C4 -4 15 -4 15 0.5Z'
const BODY =
  'M0 -66C10 -66 15 -59 15 -50C15 -43 20 -34 20 -19C20 -6 13 -1.5 0 -1.5C-13 -1.5 -20 -6 -20 -19C-20 -34 -15 -43 -15 -50C-15 -59 -10 -66 0 -66Z'

// Standing with his feet at 0 0, 66 high. The line around him is the only thing
// that changes with the theme.
export function drawPenguin({
  look,
  openEyes,
  nearHand,
  farHand,
}: PenguinPose): SceneShape[] {
  const face = look * 3.6
  const eye = {
    y: -52,
    size: 1.9,
    look: { x: look, y: 0 },
    open: openEyes,
    ink: FEATHERS,
    glint: BELLY,
  } as const
  const tie = `M${round(face)} -37.5`

  return [
    { path: FEET, fill: BOW_TIE, stroke: BOW_TIE, strokeWidth: LINE },
    drawFlipper(farHand, 1),
    { path: BODY, fill: FEATHERS, stroke: 'ink', strokeWidth: LINE },
    { path: drawBelly(face), fill: BELLY },
    { path: drawFace(face), fill: BELLY },
    ...drawEye({ ...eye, x: face * 1.15 - 5 }),
    ...drawEye({ ...eye, x: face * 1.15 + 5 }),
    { path: drawBeak(face), fill: BOW_TIE },
    {
      path: `${tie}L${round(face - 7)} -41V-34Z${tie}L${round(face + 7)} -41V-34Z`,
      fill: BOW_TIE,
      stroke: BOW_TIE,
      strokeWidth: LINE,
    },
    drawFlipper(nearHand, -1),
  ]
}

function drawFlipper(hand: Point, side: -1 | 1): SceneShape {
  const shoulder = { x: side * 13, y: -36 }
  const bend = {
    x: mix(shoulder.x, hand.x, 0.5) + side * 3,
    y: mix(shoulder.y, hand.y, 0.5) + 6,
  }

  const middleLine = [...Array(STEPS_IN_FLIPPER + 1).keys()].map(
    function placeStep(step) {
      const curve = { from: shoulder, bend, to: hand }

      return followCurve(curve, step / STEPS_IN_FLIPPER)
    },
  )

  return {
    path: drawTaperedLimb({ middleLine, startWidth: 11, endWidth: 6 }),
    fill: FEATHERS,
    stroke: 'ink',
    strokeWidth: LINE,
  }
}

// Belly, face and beak move a little to the side he looks to.
function drawBelly(face: number): string {
  const right = round(face * 0.6 + 13.5)
  const left = round(face * 0.6 - 13.5)
  const top = `${round(face)} -37`

  return [
    `M${top}C${round(face + 10)} -37 ${right} -28 ${right} -18`,
    `C${right} -8 9 -4 ${round(face * 0.4)} -4`,
    `C-9 -4 ${left} -8 ${left} -18`,
    `C${left} -28 ${round(face - 10)} -37 ${top}Z`,
  ].join('')
}

function drawFace(face: number): string {
  function besideFace(across: number, y: number): string {
    return `${round(face + across)} ${y}`
  }

  return [
    `M${besideFace(0, -56)}`,
    `C${besideFace(2, -60)} ${besideFace(10.5, -59)} ${besideFace(10, -51.5)}`,
    `C${besideFace(9.6, -45)} ${besideFace(4, -43)} ${besideFace(0, -43)}`,
    `C${besideFace(-4, -43)} ${besideFace(-9.6, -45)} ${besideFace(-10, -51.5)}`,
    `C${besideFace(-10.5, -59)} ${besideFace(-2, -60)} ${besideFace(0, -56)}Z`,
  ].join('')
}

function drawBeak(face: number): string {
  const middle = face * 1.3
  const tip = face * 1.7
  const left = `${round(middle - 3.4)} -48.4`
  const right = `${round(middle + 3.4)} -48.4`

  return [
    `M${left}Q${round(middle)} -50.4 ${right}`,
    `Q${round(tip + 1)} -44.4 ${round(tip)} -43.6`,
    `Q${round(tip - 1)} -44.4 ${left}Z`,
  ].join('')
}

// The cloth lies over him. Only his shape is left, and his beak when he turns.
export function drawCoveredPenguin(look: number): SceneShape[] {
  const leftBeak = round(-16 - 11 * Math.max(-look, 0))
  const rightBeak = round(16 + 11 * Math.max(look, 0))
  const beakFold = `M${round(look * 19.4)} -47.6Q${round(look * 9)} -44 ${round(look * 4)} -36`

  const cloth = [
    'M-32 5C-24 2 -21 -8 -20.5 -20C-20 -31 -18 -38 -17 -44',
    `Q-17 -47 ${leftBeak} -48.5Q-15.5 -51 -15 -55`,
    'C-13 -63 -8 -67.5 0 -67.5C8 -67.5 13 -63 15 -55',
    `Q15.5 -51 ${rightBeak} -48.5Q17 -47 17 -44`,
    'C18 -38 20 -31 20.5 -20C21 -8 24 2 32 5',
    'Q26 8 20 4Q13 0 7 4Q0 8 -7 4Q-13 0 -20 4Q-26 8 -32 5Z',
  ].join('')

  return [
    { path: cloth, fill: 'page', stroke: 'ink', strokeWidth: LINE },
    {
      path: beakFold,
      stroke: FOLD,
      strokeWidth: LINE,
      opacity: 0.34 * Math.abs(look),
    },
    {
      path: 'M-10 -26Q-10.5 -12 -13 -3M9 -30Q9.5 -14 13 -3',
      stroke: FOLD,
      strokeWidth: LINE,
      opacity: 0.34,
    },
  ]
}
