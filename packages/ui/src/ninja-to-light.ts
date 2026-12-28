import { type KidStance, readStance, type StanceStory } from './kid-stance'
import { drawEyesInTheDark, drawNinja, type Ninja } from './ninja-figure'
import { drawBundle, drawLostSandal, drawPuff } from './ninja-props'
import {
  drawLine,
  drawOval,
  mix,
  mixPoints,
  readShare,
  readTrack,
  slowDown,
  smoothen,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  layPages,
  type PageCut,
  type PagePiece,
  type SceneScreen,
  type SceneShape,
} from './theme-scene'

interface Glance {
  // As a share of the screen.
  across: number
  down: number
  opens: number
  closes: number
  look: Point
}

export const DAY_SECONDS = 2.3

const GLANCES: readonly Glance[] = [
  {
    across: 0.24,
    down: 0.3,
    opens: 0.2,
    closes: 0.38,
    look: { x: 1, y: 0.3 },
  },
  {
    across: 0.74,
    down: 0.66,
    opens: 0.36,
    closes: 0.54,
    look: { x: -1, y: -0.4 },
  },
]
// The third time he stays, takes the night in both hands and pulls.
const COMES_CLOSER_AT = 0.52
const PULLS = { start: 0.8, end: 1.2 }
const LATEST_CORNER = 0.4
const VANISHES_AT = 1.72
const SANDAL_FALLS_AT = 1.86
const SANDAL_IS_GONE_AT = 2.24
const POINTS_ON_EACH_SIDE = 14

const REACHING: KidStance = {
  lean: 0,
  headTilt: 0,
  torsoShare: 1,
  leftHand: { x: -13, y: -8 },
  rightHand: { x: 13, y: -8 },
  leftFoot: { x: -7, y: 17, toeAngle: -1.4 },
  rightFoot: { x: 7, y: 17, toeAngle: 1.4 },
  look: { x: 0, y: 0 },
  eyesOpen: 1,
  mouthOpen: 0,
  hairLift: 0,
}

const HOLDING: KidStance = {
  ...REACHING,
  torsoShare: 0.9,
  leftHand: { x: -8, y: -3 },
  rightHand: { x: 8, y: -3 },
  leftFoot: { x: -9, y: 14, toeAngle: -1.4 },
  rightFoot: { x: 9, y: 14, toeAngle: 1.4 },
}

const CAUGHT: KidStance = {
  ...HOLDING,
  torsoShare: 1.04,
  leftFoot: { x: -5, y: 18, toeAngle: -1.4 },
  rightFoot: { x: 5, y: 18, toeAngle: 1.4 },
  eyesOpen: 1.25,
}

const DAY_STANCES: StanceStory = [
  { second: PULLS.start, stance: REACHING },
  { second: 1.1, stance: HOLDING, pace: 'slow-down' },
  { second: 1.2, stance: HOLDING },
  { second: 1.28, stance: CAUGHT, pace: 'overshoot' },
  { second: 1.36, stance: { ...CAUGHT, look: { x: -1.3, y: 0 } } },
  { second: 1.46, stance: { ...CAUGHT, look: { x: -1.3, y: 0 } } },
  { second: 1.53, stance: { ...CAUGHT, look: { x: 1.3, y: 0 } } },
  { second: 1.62, stance: { ...CAUGHT, look: { x: 1.3, y: 0 } } },
  {
    second: 1.7,
    stance: { ...HOLDING, look: { x: 0, y: 0.6 }, eyesOpen: 0.7 },
  },
]

function findDayPlace({ width, height }: SceneScreen) {
  const scale = Math.min(Math.max(Math.min(width, height) / 150, 2.1), 4.4)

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

// On the dark page he can't be seen. There are only his eyes, then his hands.
export function drawEyesOfNight(
  seconds: number,
  screen: SceneScreen,
): SceneShape[] {
  const { width, height } = screen
  const place = findDayPlace(screen)
  const scale = place.scale * 0.9

  const glances = GLANCES.flatMap(function drawGlance(glance) {
    const opened = readShare(seconds, glance.opens, glance.opens + 0.05)
    const closed = readShare(seconds, glance.closes - 0.05, glance.closes)

    return drawEyesInTheDark({
      middle: { x: glance.across * width, y: glance.down * height },
      scale,
      holeOpen: smoothen(opened) * (1 - smoothen(closed)),
      look: glance.look,
      eyesOpen: 1,
    })
  })

  const comesCloser = readShare(
    seconds,
    COMES_CLOSER_AT,
    COMES_CLOSER_AT + 0.07,
  )

  if (comesCloser == 0 || seconds >= PULLS.end) {
    return glances
  }

  const ownEyes = drawEyesInTheDark({
    middle: { x: place.x, y: place.y - 26.6 * place.scale },
    scale: place.scale,
    holeOpen: smoothen(comesCloser),
    look: { x: 0, y: 0 },
    eyesOpen: readTrack(
      [
        [0.62, 1],
        [0.66, 0.1],
        [0.7, 1],
      ],
      seconds,
    ),
  })

  return [...glances, ...ownEyes, ...drawGrabbingHands(seconds, screen)]
}

function drawGrabbingHands(seconds: number, screen: SceneScreen): SceneShape[] {
  const { x, y, scale } = findDayPlace(screen)
  const share = slowDown(readShare(seconds, 0.68, 0.76))
  const size = 2.8 * scale * share

  if (size == 0) {
    return []
  }

  return [-13, 13].map(function drawHand(across): SceneShape {
    const hand = { x: x + across * scale, y: y - 8 * scale }

    return {
      path: drawOval(hand, size, size),
      fill: 'page',
      stroke: 'ink',
      strokeWidth: 1.5,
    }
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
    shapes.push(...drawNinja(ninja))
  }

  shapes.push(...drawHeldBundle(seconds, screen))

  const isSandalThere = seconds >= VANISHES_AT && seconds < SANDAL_IS_GONE_AT

  if (isSandalThere) {
    const falling = readShare(seconds, SANDAL_FALLS_AT, SANDAL_IS_GONE_AT)
    const hop = 10 * scale * Math.sin(Math.min(falling * 2.6, 1) * Math.PI)
    const fall = screen.height - place.y + 40 * scale

    shapes.push(
      ...drawLostSandal({
        x: place.x + falling * 22 * scale,
        y: place.y - hop + falling ** 2 * fall,
        scale: scale * 0.75,
        angle: 70 + falling * 260,
      }),
    )
  }

  const puffShare = readShare(seconds, VANISHES_AT - 0.06, VANISHES_AT + 0.38)
  const puffMiddle = { x: place.x, y: place.y - 10 * scale }

  return [...shapes, ...drawPuff(puffMiddle, 30 * scale, puffShare)]
}

function drawHeldBundle(seconds: number, screen: SceneScreen): SceneShape[] {
  const grown = readShare(seconds, PULLS.end - 0.14, PULLS.end + 0.04)

  if (grown == 0 || seconds >= VANISHES_AT) {
    return []
  }

  const held = findHeldPlace(screen)
  const { scale } = findDayPlace(screen)
  const size = readTrack(
    [
      [0, 0.1],
      [0.7, 1.15],
      [1, 1],
    ],
    grown,
  )

  return drawBundle({
    ...held,
    scale: scale * size,
    angle: mix(-20, 0, grown),
  })
}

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
