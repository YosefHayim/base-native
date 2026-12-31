import { drawBallShadow, drawPlateRim, drawSteelBall } from './ball-drawings'
import {
  BALL_HOME_SECONDS,
  BALL_IN_HOLE,
  describeBoards,
  findBall,
  findPlate,
  type Plate,
  placeOnPlate,
  showPlatePoint,
} from './ball-plate'
import { makePlayable } from './playable-scene'
import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import {
  drawOval,
  mix,
  readShare,
  round,
  settle,
  slowDown,
  smoothen,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type {
  PageName,
  PlacedSceneMoment,
  SceneArt,
  SceneColor,
  ScenePicture,
  SceneShape,
} from './theme-scene/theme-scene'

interface PlacedBallMoment extends PlacedSceneMoment {
  seconds: number
}

interface ButtonLooks {
  place: Point
  signScale: number
  // How far the hole is open, from 0 to 1.
  open: number
  // Like the page around it: 0 is full light, 1 is black.
  shade: number
  // The page with the sign that the button shows, if it isn't its own.
  signOfPage?: PageName
}

const SCENE_SECONDS = 1.8
const HOLE_RADIUS = 10.5
const LINE = 1.5
const HOVER_PEEK = 0.62

// A steel ball rolls out of the button. Its weight tips the page over like a
// plate, it rolls around the edge, and on the other side back into its hole.
export const ballScene = makePlayable({
  name: 'ball',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawBallScene,
})

function drawBallScene(moment: PlacedSceneMoment): ScenePicture {
  const { action } = moment

  if (action.kind != 'pressed' || action.time == 0) {
    return drawRest(moment)
  }

  if (action.time == 1) {
    return drawEnd(moment)
  }

  return drawTippingPage({ ...moment, seconds: action.time * SCENE_SECONDS })
}

// Pointing at the button lets the ball look out of it.
function drawRest(moment: PlacedSceneMoment): ScenePicture {
  const { button, promise } = moment
  const peek = HOVER_PEEK * promise.calm
  const looks = { place: button, signScale: 1 - peek, open: peek, shade: 0 }

  const shapes = [
    ...drawButton(moment, 'old', looks),
    ...drawSteelBall(button, measureRisingBall(peek)),
  ]

  return { pieces: [{ page: 'old' }], art: [drawAbove(moment, 'old', shapes)] }
}

function drawEnd(moment: PlacedSceneMoment): ScenePicture {
  const looks = { place: moment.button, signScale: 1, open: 0, shade: 0 }
  const shapes = drawButton(moment, 'new', looks)

  return { pieces: [{ page: 'new' }], art: [drawAbove(moment, 'new', shapes)] }
}

function drawTippingPage(moment: PlacedBallMoment): ScenePicture {
  const plate = findPlate(moment)
  const boards = describeBoards(plate, moment)
  const oldShade = round(0.32 * plate.upright)
  const newShade = round(0.26 * plate.upright)

  return {
    backdrop: pickBackdrop(moment),
    pieces: [
      { page: 'old', board: boards.old, shade: oldShade },
      { page: 'new', board: boards.new, shade: newShade },
    ],
    art: [
      drawAbove(moment, 'old', [
        ...drawPlateRim(plate, moment),
        ...drawOldButton(plate, moment, oldShade),
      ]),
      drawAbove(moment, 'new', [
        ...drawNewButton(plate, moment, newShade),
        ...drawRollingBall(plate, moment),
      ]),
    ],
  }
}

function drawAbove(
  moment: PlacedSceneMoment,
  page: PageName,
  shapes: SceneShape[],
): SceneArt {
  if (isPageDark(moment, page)) {
    return { place: 'over-both', theme: 'dark', shapes }
  }

  return { place: 'over-both', theme: 'light', shapes }
}

function isPageDark(
  { isGettingDark }: PlacedSceneMoment,
  page: PageName,
): boolean {
  return isGettingDark == (page == 'new')
}

function pickBackdrop({
  isGettingDark,
}: PlacedSceneMoment): NonNullable<ScenePicture['backdrop']> {
  if (isGettingDark) {
    return { theme: 'dark', color: 'fill' }
  }

  return { theme: 'light', color: 'fill' }
}

// The button with its hole

function drawOldButton(
  plate: Plate,
  moment: PlacedBallMoment,
  shade: number,
): SceneShape[] {
  const open = openHole(moment)
  const looks = { place: ORIGIN, signScale: 1 - open, open, shade }
  let signOfPage: PageName = 'old'

  if (moment.seconds > HOLE_CLOSES_AT) {
    signOfPage = 'new'
  }

  const shapes = drawButton(moment, 'old', { ...looks, signOfPage })

  return layOnPlate(shapes, { page: 'old', plate, moment })
}

function drawNewButton(
  plate: Plate,
  moment: PlacedBallMoment,
  shade: number,
): SceneShape[] {
  const sinceHome = moment.seconds - BALL_HOME_SECONDS
  const open = openHole(moment)
  let signScale = 1 - open

  if (sinceHome > 0.1) {
    signScale = settle({
      secondsSince: sinceHome - 0.1,
      calming: 9,
      swingsPerSecond: 1.6,
    })
  }

  const looks = { place: ORIGIN, signScale, open, shade }
  const shapes = drawButton(moment, 'new', looks)

  return layOnPlate(shapes, { page: 'new', plate, moment })
}

// Behind the ball the hole closes over with the coming sign. It opens again
// just before the ball is back.
function openHole(moment: PlacedBallMoment): number {
  const { seconds } = moment
  const closed = readShare(seconds, HOLE_CLOSES_AT, HOLE_CLOSES_AT + 0.14)

  if (closed < 1) {
    return readRising(moment) * (1 - smoothen(closed))
  }

  const sinceHome = seconds - BALL_HOME_SECONDS
  const openAgain = smoothen(readShare(sinceHome, -0.18, -0.06))
  const closedAgain = smoothen(readShare(sinceHome, 0.1, 0.24))

  return openAgain * (1 - closedAgain)
}

const HOLE_CLOSES_AT = 0.24

const ORIGIN = { x: 0, y: 0 }

function drawButton(
  moment: PlacedSceneMoment,
  page: PageName,
  { place, signScale, open, shade, signOfPage = page }: ButtonLooks,
): SceneShape[] {
  const isDark = isPageDark(moment, page)
  const [face, ...sign] = drawRoundButton({
    place,
    isMirrored: moment.isMirrored,
    turned: Number(isPageDark(moment, signOfPage)),
    signScale,
  })

  if (face == null) {
    return []
  }

  const shapes = [face, ...drawHole(place, open, isDark), ...sign]

  if (shade > 0) {
    const path = drawOval(place, SCENE_BUTTON_RADIUS, SCENE_BUTTON_RADIUS)

    shapes.push({ path, fill: '#000000', opacity: shade })
  }

  return shapes
}

function drawHole(
  { x, y }: Point,
  open: number,
  isDark: boolean,
): SceneShape[] {
  if (open < 0.03) {
    return []
  }

  let depth: SceneColor = 'rim'
  let wall: SceneColor = '#8e8e95'

  if (isDark) {
    depth = 'page'
    wall = 'rim'
  }

  // The light from above only reaches the wall below the upper edge.
  const radius = HOLE_RADIUS * open
  const wallRadius = Math.max(radius - LINE / 2, 0.1)
  const wallTop = round(y - wallRadius * 0.34)
  const wallStart = `${round(x - wallRadius * 0.94)} ${wallTop}`
  const wallEnd = `${round(x + wallRadius * 0.94)} ${wallTop}`
  const size = `${round(wallRadius)} ${round(wallRadius)}`

  return [
    { path: drawOval({ x, y }, radius, radius), fill: depth },
    {
      path: `M${wallStart}A${size} 0 0 1 ${wallEnd}`,
      stroke: wall,
      strokeWidth: LINE,
    },
  ]
}

// Around a small button the plate is nearly flat, so one matrix is enough.
function layOnPlate(
  shapes: SceneShape[],
  {
    page,
    plate,
    moment,
  }: { page: PageName; plate: Plate; moment: PlacedBallMoment },
): SceneShape[] {
  const { button } = moment

  function show(spot: Point): Point {
    return showPlatePoint(placeOnPlate(page, spot, 0, moment), plate, moment)
  }

  const middle = show(button)
  const right = show({ x: button.x + 1, y: button.y })
  const below = show({ x: button.x, y: button.y + 1 })
  const across = { x: right.x - middle.x, y: right.y - middle.y }
  const down = { x: below.x - middle.x, y: below.y - middle.y }
  const isSeenFromBehind = across.x * down.y - across.y * down.x <= 0

  if (isSeenFromBehind) {
    return []
  }

  const matrix = [across.x, across.y, down.x, down.y, middle.x, middle.y]
    .map(function writeExactly(amount) {
      return amount.toFixed(4)
    })
    .join(' ')

  return shapes.map(function lay(shape) {
    const { transform = '' } = shape

    return { ...shape, transform: `matrix(${matrix}) ${transform}` }
  })
}

// The ball

// After a look out of the button the ball goes on from there.
function readRising({ seconds, promise }: PlacedBallMoment): number {
  const rising = slowDown(readShare(seconds, 0, 0.12))

  return Math.max(rising, HOVER_PEEK * promise.calm)
}

function measureRisingBall(rising: number): number {
  return BALL_IN_HOLE * Math.sqrt(rising)
}

function drawRollingBall(plate: Plate, moment: PlacedBallMoment): SceneShape[] {
  const ball = findBall(moment)
  const place = showPlatePoint(ball.middle, plate, moment)
  const sinceHome = moment.seconds - BALL_HOME_SECONDS

  // Deep in its hole it looks smaller, and then the hole closes over it.
  const sinking = mix(1, 0.72, smoothen(readShare(sinceHome, 0, 0.12)))
  const covered = 1 - smoothen(readShare(sinceHome, 0.1, 0.24))
  const risen = measureRisingBall(readRising(moment)) / BALL_IN_HOLE
  const radius = ball.radius * place.scale * risen * sinking * covered

  return [
    ...drawBallShadow(ball, plate, moment),
    ...drawSteelBall(place, radius),
  ]
}
