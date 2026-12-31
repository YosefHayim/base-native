import {
  type KidStance,
  placeKid,
  readStance,
  type StanceStory,
} from './kid-stance'
import {
  drawNinja,
  drawSlit,
  findNinjaSlit,
  type Ninja,
  SCARF_COLOR,
} from './ninja-figure'
import { drawBundle, drawPuff } from './ninja-props'
import {
  drawLine,
  drawOval,
  mix,
  mixPoints,
  moveAlongAngle,
  readShare,
  readTrack,
  slowDown,
  smoothen,
  type Track,
  toDegrees,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { findStickJoints } from './stick-figure'
import { drawTail } from './stick-parts'
import {
  layPages,
  type PageCut,
  type PagePiece,
  type SceneScreen,
  type SceneShape,
} from './theme-scene/theme-scene'

interface Glance {
  // As a share of the screen.
  across: number
  down: number
  opens: number
  closes: number
  // -1 looks to the left at the end, 1 to the right.
  looksTo: number
}

export const DAY_SECONDS = 2.3

const GLANCES: readonly Glance[] = [
  {
    across: 0.24,
    down: 0.3,
    opens: 0.2,
    closes: 0.38,
    looksTo: 1,
  },
  {
    across: 0.74,
    down: 0.66,
    opens: 0.36,
    closes: 0.54,
    looksTo: -1,
  },
]
// The third time he stays, takes the night in both hands and pulls.
const COMES_CLOSER_AT = 0.52
const PULLS = { start: 0.8, end: 1.2 }
const LATEST_CORNER = 0.4
const VANISHES_AT = 1.72
const SCARF_FALLS_AT = 1.76
const SCARF_IS_GONE_AT = 2.24
const POINTS_ON_EACH_SIDE = 14

const REACHING: KidStance = {
  lean: 0,
  headTilt: 0,
  torsoShare: 1,
  leftHand: { x: -13, y: -8 },
  rightHand: { x: 13, y: -8 },
  leftFoot: { x: -7, y: 17 },
  rightFoot: { x: 7, y: 17 },
}

// He pulls with his whole weight, deep in his knees.
const HOLDING: KidStance = {
  ...REACHING,
  torsoShare: 0.82,
  leftHand: { x: -8, y: -3 },
  rightHand: { x: 8, y: -3 },
  leftFoot: { x: -16, y: 10 },
  rightFoot: { x: 16, y: 10 },
}

// Suddenly it is day. He stands bolt upright, with the night in his left hand.
const CAUGHT: KidStance = {
  ...HOLDING,
  torsoShare: 1.12,
  leftHand: { x: -22, y: -19 },
  rightHand: { x: 9, y: -3 },
  leftFoot: { x: -4, y: 18.5 },
  rightFoot: { x: 4, y: 18.5 },
}

const LOOKS_LEFT: KidStance = { ...CAUGHT, lean: 0.12, headTilt: -0.3 }
const LOOKS_RIGHT: KidStance = { ...CAUGHT, lean: -0.12, headTilt: 0.3 }

// The sack is close to him again, so the smoke hides both.
const ABOUT_TO_VANISH: KidStance = {
  ...HOLDING,
  leftHand: { x: -13, y: -17 },
  rightHand: { x: 13, y: -5 },
}

const DAY_STANCES: StanceStory = [
  { second: PULLS.start, stance: REACHING },
  { second: 1.1, stance: HOLDING, pace: 'slow-down' },
  { second: 1.2, stance: HOLDING },
  { second: 1.3, stance: CAUGHT, pace: 'overshoot' },
  { second: 1.37, stance: LOOKS_LEFT, pace: 'overshoot' },
  { second: 1.46, stance: LOOKS_LEFT },
  { second: 1.53, stance: LOOKS_RIGHT, pace: 'overshoot' },
  { second: 1.62, stance: LOOKS_RIGHT },
  { second: 1.7, stance: ABOUT_TO_VANISH },
]

function findDayPlace({ width, height }: SceneScreen) {
  const scale = Math.min(Math.max(Math.min(width, height) / 125, 2.4), 5.6)

  return { x: width * 0.47, y: height * 0.52, scale }
}

// The night is gathered at one place in front of his belly.
export function findHeldPlace(screen: SceneScreen): Point {
  const { x, y, scale } = findDayPlace(screen)

  return { x, y: y - 3 * scale }
}

export function placeCaughtNinja(
  seconds: number,
  screen: SceneScreen,
): Ninja | null {
  if (seconds < PULLS.start || seconds >= VANISHES_AT) {
    return null
  }

  const { x, y, scale } = findDayPlace(screen)
  const stance = readStance(DAY_STANCES, seconds)

  // His feet stay where they are while he bends his knees.
  const lowest = Math.max(stance.leftFoot.y, stance.rightFoot.y)

  return {
    pelvis: { x, y: y + (17 - lowest) * scale },
    scale,
    rolled: 0,
    stance,
    glance: readTrack(
      [
        [1.3, 0],
        [1.36, -1],
        [1.46, -1],
        [1.52, 1],
        [1.62, 1],
        [1.7, 0],
      ],
      seconds,
    ),
    wind: {
      x: readTrack(
        [
          [PULLS.start, 24],
          [1.2, 27],
          [1.5, 14],
        ],
        seconds,
      ),
      y: readTrack(
        [
          [PULLS.start, -6],
          [1.2, -14],
          [1.5, 9],
        ],
        seconds,
      ),
    },
    wavePhase: seconds * 11,
  }
}

// The first two are closer than he is, so they look larger.
const SLIT_REACH = 4

// On the dark page he can't be seen. There is only his slit, then his hands.
export function drawEyesOfNight(
  seconds: number,
  screen: SceneScreen,
): SceneShape[] {
  const { width, height } = screen
  const place = findDayPlace(screen)

  const glances = GLANCES.flatMap(function drawGlance(glance) {
    const opened = readShare(seconds, glance.opens, glance.opens + 0.05)
    const closed = readShare(seconds, glance.closes - 0.05, glance.closes)

    return drawSlit(
      {
        middle: { x: glance.across * width, y: glance.down * height },
        reach: SLIT_REACH * place.scale,
        glance: mix(-glance.looksTo, glance.looksTo, smoothen(opened)),
      },
      smoothen(opened) * (1 - smoothen(closed)),
    )
  })

  const comesCloser = readShare(
    seconds,
    COMES_CLOSER_AT,
    COMES_CLOSER_AT + 0.07,
  )

  const ninja = placeCaughtNinja(Math.max(seconds, PULLS.start), screen)

  if (comesCloser == 0 || ninja == null || seconds >= PULLS.end) {
    return glances
  }

  const blink = readTrack(
    [
      [0.62, 1],
      [0.66, 0.1],
      [0.7, 1],
    ],
    seconds,
  )
  const ownSlit = drawSlit(findNinjaSlit(ninja), smoothen(comesCloser) * blink)

  return [...glances, ownSlit, ...drawGrabbingHands(seconds, ninja)]
}

function drawGrabbingHands(seconds: number, ninja: Ninja): SceneShape[] {
  const share = slowDown(readShare(seconds, 0.68, 0.76))
  const size = 1.6 * ninja.scale * share

  if (size == 0) {
    return []
  }

  const { leftArm, rightArm } = findStickJoints(placeKid(ninja.stance, ninja))

  return [leftArm.end, rightArm.end].map(function drawHand(hand): SceneShape {
    return { path: drawOval(hand, size, size), fill: 'page' }
  })
}

// The corners of the page come last, so its sides bend inwards like a cloth.
export function pullNightTogether(
  seconds: number,
  screen: SceneScreen,
): Point[] {
  return listPointsAroundPage(screen).map(function pull(point) {
    return pullPoint(point, seconds, screen)
  })
}

// Every point moves straight to his hands.
function pullPoint(point: Point, seconds: number, screen: SceneScreen): Point {
  const { width, height } = screen
  const held = findHeldPlace(screen)
  const farthest = Math.hypot(
    Math.max(held.x, width - held.x),
    Math.max(held.y, height - held.y),
  )
  const pulled = readShare(seconds, PULLS.start, PULLS.end)

  const distance = Math.hypot(point.x - held.x, point.y - held.y) / farthest
  const start = LATEST_CORNER * distance ** 2
  const share = readShare(pulled, start, start + 1 - LATEST_CORNER)

  return mixPoints(point, held, smoothen(share) ** 1.3)
}

function listPointsAroundPage({ width, height }: SceneScreen): Point[] {
  const corners: [Point, Point][] = [
    [
      { x: 0, y: 0 },
      { x: width, y: 0 },
    ],
    [
      { x: width, y: 0 },
      { x: width, y: height },
    ],
    [
      { x: width, y: height },
      { x: 0, y: height },
    ],
    [
      { x: 0, y: height },
      { x: 0, y: 0 },
    ],
  ]

  return corners.flatMap(function divideSide([start, end]) {
    return [...Array(POINTS_ON_EACH_SIDE).keys()].map(function place(order) {
      return mixPoints(start, end, order / POINTS_ON_EACH_SIDE)
    })
  })
}

export function layDayPage(seconds: number, screen: SceneScreen): PagePiece[] {
  if (seconds <= PULLS.start) {
    return layPages('old', { kind: 'whole' })
  }

  if (seconds >= PULLS.end) {
    return layPages('new', { kind: 'whole' })
  }

  const outline = pullNightTogether(seconds, screen)

  return layPages('old', cutNight(outline, screen))
}

function cutNight(outline: Point[], screen: SceneScreen): PageCut {
  const held = findHeldPlace(screen)
  const across = outline.map(function measure({ x }) {
    return Math.abs(x - held.x)
  })
  const down = outline.map(function measure({ y }) {
    return Math.abs(y - held.y)
  })

  return {
    kind: 'cut',
    outline,
    phoneCut: {
      kind: 'oval',
      middle: held,
      radiusAlong: Math.max(...across) * 0.6,
      radiusAcross: Math.max(...down) * 0.6,
      turn: 0,
    },
  }
}

// Folds in the cloth run from his hands to its edge.
export function drawFolds(seconds: number, screen: SceneScreen): SceneShape[] {
  if (seconds <= PULLS.start || seconds >= PULLS.end) {
    return []
  }

  const held = findHeldPlace(screen)
  const strength = smoothen(readShare(seconds, PULLS.start, PULLS.start + 0.14))

  const folds = pullNightTogether(seconds, screen)
    .filter(function isFold(_point, order) {
      return order % 3 == 1
    })
    .map(function drawFold(point) {
      return drawLine([mixPoints(held, point, 0.14), point])
    })

  return [
    {
      path: folds.join(''),
      stroke: 'ink',
      strokeWidth: 1.5,
      opacity: 0.35 * strength,
    },
  ]
}

export function drawDayTrick(
  seconds: number,
  screen: SceneScreen,
): SceneShape[] {
  const place = findDayPlace(screen)
  const { scale } = place
  const ninja = placeCaughtNinja(seconds, screen)
  const shapes: SceneShape[] = []

  if (ninja != null) {
    shapes.push(...drawBundleInHand(seconds, ninja, screen))
    shapes.push(...drawNinja(ninja))
  }

  if (seconds >= VANISHES_AT && seconds < SCARF_IS_GONE_AT) {
    shapes.push(drawLostScarf(seconds, screen))
  }

  const puffShare = readShare(seconds, VANISHES_AT - 0.06, VANISHES_AT + 0.38)
  const puffMiddle = { x: place.x, y: place.y - 10 * scale }

  return [...shapes, ...drawPuff(puffMiddle, 34 * scale, puffShare)]
}

// He is gone, and his scarf sails down where he stood.
function drawLostScarf(seconds: number, screen: SceneScreen): SceneShape {
  const { x, y, scale } = findDayPlace(screen)
  const falling = readShare(seconds, SCARF_FALLS_AT, SCARF_IS_GONE_AT)
  const swing = Math.sin(falling * Math.PI * 3)
  const fall = screen.height - y + 44 * scale

  return drawTail({
    knot: {
      x: x + (swing * 9 - 8) * scale,
      y: y - 20 * scale + falling ** 2 * fall,
    },
    wind: { x: 19, y: 5 * swing },
    phase: seconds * 14,
    scale,
    width: 2,
    color: SCARF_COLOR,
  })
}

// The night is tied up between his hands, then it hangs from the left one, away
// from his body.
function drawBundleInHand(
  seconds: number,
  ninja: Ninja,
  screen: SceneScreen,
): SceneShape[] {
  const grown = readShare(seconds, PULLS.end - 0.14, PULLS.end + 0.04)

  if (grown == 0) {
    return []
  }

  const { leftArm } = findStickJoints(placeKid(ninja.stance, ninja))
  const taken = smoothen(readShare(seconds, PULLS.end - 0.02, PULLS.end + 0.06))
  const knot = mixPoints(findHeldPlace(screen), leftArm.end, taken)
  const angle = readTrack(BUNDLE_SWINGS, seconds)
  const size = readTrack(
    [
      [0, 0.1],
      [0.7, 1.15],
      [1, 1],
    ],
    grown,
  )
  const scale = ninja.scale * size * BUNDLE_SIZE
  const middle = moveAlongAngle(knot, -angle, KNOT_HEIGHT * scale)

  return drawBundle({ ...middle, scale, angle: toDegrees(angle) })
}

// About one and a half times as wide as his head.
const BUNDLE_SIZE = 0.52
const KNOT_HEIGHT = 6
const BUNDLE_SWINGS: Track = [
  [1.2, 0],
  [1.3, 0.66, 'slow-down'],
  [1.42, -0.38],
  [1.54, 0.24],
  [1.64, -0.1],
  [1.7, 0],
]

// When the edge of the night has passed the button.
export function isButtonInDay(seconds: number, screen: SceneScreen): boolean {
  if (seconds < PULLS.start) {
    return false
  }

  if (seconds >= PULLS.end) {
    return true
  }

  const { button } = screen
  const held = findHeldPlace(screen)
  const buttonDistance = Math.hypot(button.x - held.x, button.y - held.y)
  const direction = Math.atan2(button.y - held.y, button.x - held.x)

  // The point of the cloth that goes over the button on its way to his hands.
  const [pointBehindButton] = listPointsAroundPage(screen).sort(
    function byDirection(first, second) {
      return (
        measureTurn(first, held, direction) -
        measureTurn(second, held, direction)
      )
    },
  )

  if (pointBehindButton == null) {
    return true
  }

  const edge = pullPoint(pointBehindButton, seconds, screen)

  return Math.hypot(edge.x - held.x, edge.y - held.y) < buttonDistance
}

function measureTurn(point: Point, middle: Point, direction: number): number {
  const angle = Math.atan2(point.y - middle.y, point.x - middle.x)

  return 1 - Math.cos(angle - direction)
}
