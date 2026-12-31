import { keepBetween } from '../device/keep-between'
import {
  type Figure,
  findFigureSize,
  findInFigure,
  findStandingHeight,
  placeFigure,
} from './figure-parts'
import {
  cutAlongHem,
  drawFolds,
  type Hem,
  pullClothOff,
  readHem,
  throwClothOn,
} from './penguin-cloth'
import {
  drawCoveredPenguin,
  drawPenguin,
  type PenguinPose,
} from './penguin-figure'
import { makePlayable } from './playable-scene'
import { changeSign, drawRoundButton } from './scene-button'
import {
  mix,
  mixPoints,
  readShare,
  readTrack,
  shake,
  smoothen,
  type Track,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  layPages,
  type PageBoard,
  type PagePiece,
  type PlacedSceneMoment,
  type SceneArt,
  type SceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
} from './theme-scene/theme-scene'

interface PenguinStory {
  // 0 waits behind the button, 1 is all out.
  out: Track
  // How high he hops.
  hop: Track
  lean: Track
  high: Track
  // Where his flippers reach for the cloth, seen from his feet.
  reachAcross: Track
  reachDown: Track
  // 0 lets the flippers hang, 1 has them on the cloth.
  holding: Track
  openEyes: Track
  look: Track
}

const SECONDS_TO_DARK = 1.8
const SECONDS_TO_LIGHT = 2.05

const HEIGHT = 66
const STANDS_AT = -17
const LINE = 1.5
const FOLD = '#101012'

// The cloth flies out of his hands when they can't follow it any further.
const FARTHEST_REACH = 34

// The cloth lifts the table a little. So close to the eye, the page is larger than
// the screen, and its edges stay outside while it trembles.
const LIFTED: Track = [
  [0.5, 0],
  [0.65, 1],
  [1.35, 0],
]

// In pixels and in degrees, never reached because the trembling calms down.
const FARTHEST_PUSH = 7
const FARTHEST_TURN = 0.2

const PULLING: PenguinStory = {
  out: [
    [0.02, 0],
    [0.22, 1, 'overshoot'],
    [1.5, 1],
    [1.72, 0],
  ],
  hop: [
    [0.04, 0],
    [0.13, 8],
    [0.24, 0, 'speed-up'],
    [0.72, 0],
    [0.8, 7],
    [0.9, 0, 'speed-up'],
  ],
  lean: [
    [0.2, 0],
    [0.36, -15],
    [0.5, -21],
    [0.66, 15],
    [0.86, 19],
    [1.02, 0],
    [1.12, 0],
    [1.24, -17],
    [1.38, -17],
    [1.5, 0],
  ],
  high: [
    [0.22, 1],
    [0.28, 0.86],
    [0.38, 1],
    [0.5, 0.88],
    [0.64, 1.1],
    [0.8, 1],
    [0.92, 0.9],
    [1.02, 1],
  ],
  reachAcross: [
    [0.22, -18],
    [0.34, -42],
    [0.5, -47],
    [0.68, 6, 'speed-up'],
    [0.9, 20],
  ],
  reachDown: [
    [0.22, -26],
    [0.34, -30],
    [0.5, -24],
    [0.68, -24],
    [0.9, -28],
  ],
  holding: [
    [0.2, 0],
    [0.33, 1],
    [0.86, 1],
    [1.02, 0],
  ],
  openEyes: [
    [0.5, 1],
    [0.56, 0.2, 'even'],
    [0.74, 0.2],
    [0.78, 1.15, 'even'],
    [1.18, 1],
    [1.22, 0.2, 'even'],
    [1.4, 0.2],
    [1.44, 1, 'even'],
  ],
  look: [
    [0.2, -1],
    [0.5, -1],
    [0.7, 0.4],
    [0.86, -0.8],
    [1.04, -0.6],
    [1.2, -0.3],
  ],
}

const THROWING: PenguinStory = {
  out: [
    [0.02, 0],
    [0.22, 1, 'overshoot'],
  ],
  hop: [
    [0.04, 0],
    [0.13, 8],
    [0.24, 0, 'speed-up'],
    [0.38, 0],
    [0.48, 6],
    [0.6, 0, 'speed-up'],
  ],
  lean: [
    [0.2, 0],
    [0.36, 18],
    [0.54, -18],
    [0.8, 0],
  ],
  high: [
    [0.22, 1],
    [0.34, 0.9],
    [0.48, 1.08],
    [0.62, 0.94],
    [0.76, 1],
  ],
  reachAcross: [
    [0.18, 16],
    [0.34, 24],
    [0.54, -40, 'speed-up'],
    [0.7, -44],
  ],
  reachDown: [
    [0.18, -20],
    [0.34, -24],
    [0.46, -32],
    [0.62, -34],
  ],
  holding: [
    [0.12, 0],
    [0.28, 1],
    [0.6, 1],
    [0.76, 0],
  ],
  openEyes: [[0, 1]],
  look: [
    [0.1, 0.6],
    [0.34, 0.6],
    [0.5, -1],
  ],
}

// Under the cloth he looks around, hops once and sinks into the button.
const COVERED_HIGH: Track = [
  [0.56, 1.16],
  [0.74, 0.92],
  [0.86, 1.03],
  [0.96, 1],
  [1.02, 1.05],
  [1.1, 1],
  [1.4, 1],
  [1.46, 1.08],
  [1.68, 0.3],
]

const COVERED_LOOK: Track = [
  [0.8, -1],
  [0.96, -1],
  [1.08, 1],
  [1.26, 1],
  [1.36, 0],
]

// A penguin whips the light page off like a tablecloth, and all that lies on the
// table stays. Later he throws the cloth back on, and it lands on him.
export const penguinScene = makePlayable({
  name: 'penguin',
  secondsToDark: SECONDS_TO_DARK,
  secondsToLight: SECONDS_TO_LIGHT,
  secondPress: 'turns-back',
  draw: drawPenguinScene,
})

function drawPenguinScene(moment: PlacedSceneMoment): ScenePicture {
  if (moment.isGettingDark) {
    return drawPulling(moment)
  }

  return drawThrowing(moment)
}

function readSeconds({ action }: SceneMoment, sceneSeconds: number): number {
  if (action.kind == 'pressed') {
    return action.time * sceneSeconds
  }

  return 0
}

// Away with the cloth

function drawPulling(moment: PlacedSceneMoment): ScenePicture {
  const { button, height, promise, isMirrored } = moment
  const seconds = readSeconds(moment, SECONDS_TO_DARK)
  const { hem, hands } = pullWithHands(seconds, moment)
  const penguin = drawWaiter(seconds, hands, moment)
  const landed = shake({
    secondsSince: seconds - 0.22,
    calming: 11,
    swingsPerSecond: 3.4,
  })
  const sign = changeSign({ seconds, changesAt: 0.06, isGettingDark: true })
  const promisedTurn = -16 * promise.calm * (1 - sign.turned)

  const drawnButton = drawRoundButton({
    place: button,
    isMirrored,
    turned: sign.turned,
    rotation: sign.rotation + promisedTurn,
    wide: 1 + 0.12 * landed,
    high: 1 - 0.12 * landed,
  })
  const onNewPage: SceneArt = {
    place: 'on-new-page',
    theme: 'dark',
    shapes: [...penguin, ...drawnButton],
  }

  const table = trembleOnTable(seconds, moment)

  if (seconds > 0.92) {
    return { pieces: [table], art: [onNewPage] }
  }

  let pieces = layPages('old', { kind: 'whole' })

  if (seconds >= 0.5) {
    pieces = [table, { page: 'old', cut: cutAlongHem(hem, moment) }]
  }

  const folds = drawFolds(hem, readShare(seconds, 0.5, 0.56))
  const pinch = drawPinch(seconds, hands, height)

  return {
    pieces,
    art: [
      {
        place: 'on-old-page',
        theme: 'light',
        shapes: [...pinch, ...folds, ...penguin, ...drawnButton],
      },
      onNewPage,
    ],
  }
}

// The hem goes through his flippers, and they follow it as far as they reach.
export function pullWithHands(
  seconds: number,
  screen: SceneScreen,
): { hem: Hem; hands: Point } {
  const hem = pullClothOff(seconds, screen)
  const reached = reachForCloth(PULLING, seconds, screen)
  const farthest = screen.button.x + FARTHEST_REACH * findFigureSize(screen)
  const hemAtHands = readHem(hem, reached.y, screen.height) + 3
  const x = Math.min(Math.max(reached.x, hemAtHands), farthest)

  return { hem, hands: { x, y: reached.y } }
}

// Everything on the table trembles once, but it stays.
function trembleOnTable(seconds: number, screen: SceneScreen): PagePiece {
  const lifted = readTrack(LIFTED, seconds)

  if (lifted == 0) {
    return { page: 'new' }
  }

  const { width, height } = screen
  const secondsSince = seconds - 0.6
  const fadingOut = 1 - smoothen(readShare(secondsSince, 0.45, 0.75))
  const push = shake({ secondsSince, calming: 6.5, swingsPerSecond: 4.4 })
  const turn = shake({ secondsSince, calming: 6, swingsPerSecond: 5 })
  const viewingDistance = width * 3

  const board: PageBoard = {
    kind: 'board',
    pin: { x: width / 2, y: height / 2 },
    x: 9 * push * fadingOut,
    y: 0,
    angle: 0.25 * turn * fadingOut,
    lean: 0,
    depth: -lifted * viewingDistance * findShareToHide(screen),
    viewingDistance,
  }

  return { page: 'new', board }
}

// How much of the page has to lie outside the screen, so that even the farthest
// push and turn never bring its edge into sight.
function findShareToHide({ width, height }: SceneScreen): number {
  const slope = Math.sin((FARTHEST_TURN * Math.PI) / 180)
  const atTheSides = FARTHEST_PUSH + (height / 2) * slope
  const aboveAndBelow = (width / 2) * slope

  return Math.max(atTheSides / (width / 2), aboveAndBelow / (height / 2))
}

// Three lines in the cloth where he takes it.
function drawPinch(
  seconds: number,
  hands: Point,
  height: number,
): SceneShape[] {
  const pinching = readShare(seconds, 0.3, 0.46)
  const strength = pinching * (1 - readShare(seconds, 0.6, 0.72))

  if (strength < 0.02) {
    return []
  }

  const length = keepBetween(height / 640, 1, 1.4) * mix(0.3, 1, strength)

  const lines = PINCH_ENDS.map(function drawLineFromHands({ x, y }) {
    const start = { x: hands.x + x * 0.05, y: hands.y + y * 0.05 }
    const end = { x: hands.x + x * length, y: hands.y + y * length }

    return `M${writePoint(start)}L${writePoint(end)}`
  })

  return [
    {
      path: lines.join(''),
      stroke: FOLD,
      strokeWidth: LINE,
      opacity: 0.24 * strength,
    },
  ]
}

const PINCH_ENDS = [
  { x: -150, y: -30 },
  { x: -146, y: 52 },
  { x: -70, y: 146 },
]

// Back with the cloth

function drawThrowing(moment: PlacedSceneMoment): ScenePicture {
  const { button, promise, isMirrored } = moment
  const seconds = readSeconds(moment, SECONDS_TO_LIGHT)
  const { hem, hands } = throwWithHands(seconds, moment)
  const landed = shake({
    secondsSince: seconds - 0.22,
    calming: 11,
    swingsPerSecond: 3.4,
  })
  const sign = changeSign({ seconds, changesAt: 0.06, isGettingDark: false })

  const oldButton = drawRoundButton({
    place: button,
    isMirrored,
    turned: sign.turned,
    wide: 1 + 0.12 * landed,
    high: 1 - 0.12 * landed,
    rotation: sign.rotation - 16 * promise.calm * sign.turned,
  })
  const onOldPage: SceneArt = {
    place: 'on-old-page',
    theme: 'dark',
    shapes: [...drawWaiter(seconds, hands, moment), ...oldButton],
  }

  if (seconds < 0.16) {
    return { pieces: layPages('new', { kind: 'gone' }), art: [onOldPage] }
  }

  const popped = shake({
    secondsSince: seconds - 1.62,
    calming: 10,
    swingsPerSecond: 3.2,
  })
  const newButton = drawRoundButton({
    place: button,
    isMirrored,
    turned: sign.turned,
    rotation: sign.rotation,
    wide: 1 - 0.14 * popped,
    high: 1 - 0.14 * popped,
  })
  const folds = drawFolds(hem, 1 - readShare(seconds, 0.7, 1.05))
  let pieces = layPages('new', { kind: 'whole' })

  if (seconds <= 1.3) {
    pieces = layPages('new', cutAlongHem(hem, moment))
  }

  return {
    pieces,
    art: [
      onOldPage,
      {
        place: 'on-new-page',
        theme: 'light',
        shapes: [...folds, ...drawUnderCloth(seconds, moment), ...newButton],
      },
    ],
  }
}

export function throwWithHands(
  seconds: number,
  screen: SceneScreen,
): { hem: Hem; hands: Point } {
  const hands = reachForCloth(THROWING, seconds, screen)

  return { hem: throwClothOn(seconds, hands, screen), hands }
}

function drawUnderCloth(seconds: number, screen: SceneScreen): SceneShape[] {
  const high = readTrack(COVERED_HIGH, seconds)

  if (high < 0.32) {
    return []
  }

  const look = readTrack(COVERED_LOOK, seconds)
  const sunk = readShare(high, 1, 0.3)
  const size = findFigureSize(screen)

  return placeFigure(drawCoveredPenguin(look), {
    x: screen.button.x,
    y: mix(findFeet(screen), screen.button.y + 13, sunk),
    size,
    lean: 3 * look,
    high,
    wide: mix(1, 0.4, sunk),
  })
}

// The penguin

function findFeet(screen: SceneScreen): number {
  const standsAt = findStandingHeight({
    button: screen.button,
    standsAt: STANDS_AT,
    figureHeight: HEIGHT * findFigureSize(screen),
  })

  return screen.button.y + standsAt
}

function reachForCloth(
  story: PenguinStory,
  seconds: number,
  screen: SceneScreen,
): Point {
  const size = findFigureSize(screen)

  return {
    x: screen.button.x + size * readTrack(story.reachAcross, seconds),
    y: findFeet(screen) + size * readTrack(story.reachDown, seconds),
  }
}

function drawWaiter(
  seconds: number,
  handsOnCloth: Point,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const waiter = poseWaiter(seconds, handsOnCloth, moment)

  if (waiter == null) {
    return []
  }

  return placeFigure(drawPenguin(waiter.pose), waiter.figure)
}

// Null while he's all behind the button.
export function poseWaiter(
  seconds: number,
  handsOnCloth: Point,
  moment: SceneMoment,
): { figure: Figure; pose: PenguinPose } | null {
  const { button, isGettingDark, promise } = moment
  let story = THROWING
  let bowing = 0
  let lookingOut = 0

  if (isGettingDark) {
    story = PULLING
    bowing = smoothen(
      readShare(seconds, 1.08, 1.22) * (1 - readShare(seconds, 1.4, 1.5)),
    )
  }

  if (seconds < 0.3) {
    lookingOut = promise.calm
  }

  const out = Math.max(readTrack(story.out, seconds), 0.5 * lookingOut)

  if (out < 0.02) {
    return null
  }

  const size = findFigureSize(moment)
  const high = readTrack(story.high, seconds)
  const hop = size * readTrack(story.hop, seconds)

  const figure = {
    x: button.x,
    y: mix(button.y + 10, findFeet(moment), out) - hop,
    size: size * mix(0.32, 1, out),
    lean: readTrack(story.lean, seconds),
    high,
    wide: 2 - high,
  }

  const onCloth = findInFigure(handsOnCloth, figure)
  const besideOnCloth = { x: onCloth.x + 2, y: onCloth.y + 2 }
  const holding = readTrack(story.holding, seconds)
  const nearHand = mixPoints(HANGING.near, BOWING.near, bowing)
  const farHand = mixPoints(HANGING.far, BOWING.far, bowing)

  const pose = {
    look: readTrack(story.look, seconds),
    openEyes: readTrack(story.openEyes, seconds),
    nearHand: mixPoints(nearHand, onCloth, holding),
    farHand: mixPoints(farHand, besideOnCloth, holding),
  }

  return { figure, pose }
}

const HANGING = { near: { x: -23, y: -17 }, far: { x: 23, y: -17 } }

// One flipper before the belly and the other one stretched out.
const BOWING = { near: { x: 4, y: -22 }, far: { x: 31, y: -40 } }
