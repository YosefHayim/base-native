import { keepBetween } from '../device/keep-between'
import { followKeys, type MotionKeys } from './scene-keys'
import { mix, mixPoints, readShare, shake, smoothen } from './scene-motion'
import type { Point } from './spread-outlines'
import type {
  PageBoard,
  PageName,
  SceneScreen,
} from './theme-scene/theme-scene'

// The page as a thick plate, with the old page on its front and the new one on
// its back. Depth 0 is the middle of the plate, and more is nearer to the eye.
export interface PlatePoint extends Point {
  depth: number
}

export interface Plate {
  // Around its level and its upright middle line, in degrees.
  lean: number
  turn: number
  pushedBack: number
  viewingDistance: number
  // From 0 to 1, how far it stands on its edge.
  upright: number
  corner: number
}

export interface Ball {
  // The page it lies on, and where on that page.
  page: PageName
  spot: Point
  middle: PlatePoint
  radius: number
  // From 0 to 1, how far it is out of its hole.
  lifted: number
}

export interface BallMoment extends SceneScreen {
  seconds: number
  isGettingDark: boolean
}

// Over which edge of the old page the plate tips, together with the ball.
type TippingEdge = 'bottom' | 'top' | 'left'

export const HALF_THICKNESS = 6
export const BALL_IN_HOLE = 9
export const BALL_HOME_SECONDS = 1.2

const LEAVES_HOLE = 0.12
const REACHES_EDGE = 0.55
const IS_AROUND_EDGE = 0.62

const TIPPING_TO_DARK: MotionKeys = [
  { at: 0.04, is: 0 },
  { at: 0.2, is: 6 },
  { at: 0.5, is: -34, speed: -420 },
  { at: 0.86, is: -189 },
  { at: 1.03, is: -175.5 },
  { at: 1.2, is: -181.4 },
  { at: 1.36, is: -180 },
]

const TIPPING_TO_LIGHT: MotionKeys = [
  { at: 0.04, is: 0 },
  { at: 0.18, is: 9 },
  { at: 0.5, is: -36, speed: -430 },
  { at: 0.86, is: -191 },
  { at: 1.03, is: -174.5 },
  { at: 1.2, is: -181.6 },
  { at: 1.36, is: -180 },
]

// On a wide page the way to the side is too long for a ball, so there the light
// comes over the upper edge.
function pickTippingEdge({
  isGettingDark,
  width,
  height,
}: BallMoment): TippingEdge {
  if (isGettingDark) {
    return 'bottom'
  }

  if (width > height) {
    return 'top'
  }

  return 'left'
}

// 1 on a phone, and up to 2.1 on a large screen, so the ball stays heavy there.
function measureSize({ width, height }: SceneScreen): number {
  return keepBetween(Math.sqrt(width * height) / 480, 1, 2.1)
}

// The plate

export function findPlate(moment: BallMoment): Plate {
  const { seconds, width, height, isGettingDark } = moment
  const edge = pickTippingEdge(moment)
  let keys = TIPPING_TO_LIGHT
  let tippingSide = height

  if (isGettingDark) {
    keys = TIPPING_TO_DARK
  }

  if (edge == 'left') {
    tippingSide = width
  }

  // A large plate swings less at the end, which is calmer to look at.
  const calmness = 1 / measureSize(moment)
  const knock = shake({
    secondsSince: seconds - BALL_HOME_SECONDS,
    calming: 9,
    swingsPerSecond: 4.5,
  })
  const swung = calmSwing(followKeys(keys, seconds), calmness)
  const tipped = swung + 1.1 * knock * calmness
  const upright = Math.abs(Math.sin((tipped * Math.PI) / 180))
  const sideways = leanUnderBall(moment) * calmness

  const plate = {
    upright,
    pushedBack: HALF_THICKNESS + (tippingSide / 2 + 16) * upright,
    viewingDistance: Math.max(1300, tippingSide * 2.4),
    corner: measureCorner(seconds),
  }

  switch (edge) {
    case 'bottom':
      return { ...plate, lean: tipped, turn: sideways }

    case 'top':
      return { ...plate, lean: -tipped, turn: sideways }

    case 'left':
      return { ...plate, lean: sideways, turn: tipped }
  }
}

function calmSwing(tipped: number, calmness: number): number {
  if (tipped > 0) {
    return tipped * calmness
  }

  const isPastTheFall = tipped < -170

  if (isPastTheFall) {
    const swing = tipped + 180

    return -180 + mix(swing, swing * calmness, readShare(-tipped, 170, 174))
  }

  return tipped
}

// The side with the ball on it hangs a little lower.
function leanUnderBall(moment: BallMoment): number {
  const { seconds, width, height } = moment
  const { x, y } = findBallMiddle(moment)
  const settling = 1 - readShare(seconds, 0.6, 1.3)
  const weight = readShare(seconds, LEAVES_HOLE, 0.3) * settling

  if (pickTippingEdge(moment) == 'left') {
    return -(y / height - 0.5) * 14 * weight
  }

  return (x / width - 0.5) * 14 * weight
}

export function describeBoards(
  plate: Plate,
  moment: BallMoment,
): Record<PageName, PageBoard> {
  const { width, height } = moment
  const { lean, turn, pushedBack, viewingDistance, corner } = plate

  const board = {
    kind: 'board',
    pin: { x: width / 2, y: height / 2 },
    x: 0,
    y: 0,
    angle: 0,
    depth: pushedBack,
    faceDepth: HALF_THICKNESS,
    viewingDistance,
    corner,
  } as const

  const oldBoard = { ...board, lean, turn }

  if (pickTippingEdge(moment) == 'left') {
    return { old: oldBoard, new: { ...board, lean, turn: turn + 180 } }
  }

  return { old: oldBoard, new: { ...board, lean: lean + 180, turn: -turn } }
}

// At rest the page fills the screen up to its corners.
function measureCorner(seconds: number): number {
  const rounded = smoothen(readShare(seconds, 0.04, 0.2))
  const filled = smoothen(readShare(seconds, 0.86, 1.1))

  return PLATE_CORNER * rounded * (1 - filled)
}

const PLATE_CORNER = 28

// The same sums a browser does for a board. Without them the drawings wouldn't
// stay on the plate.
export function showPlatePoint(
  { x, y, depth }: PlatePoint,
  { lean, turn, pushedBack, viewingDistance }: Plate,
  { width, height }: SceneScreen,
): Point & { scale: number } {
  const leanAngle = (lean * Math.PI) / 180
  const turnAngle = (turn * Math.PI) / 180
  const across = x - width / 2
  const down = y - height / 2

  const turnedAcross =
    across * Math.cos(turnAngle) + depth * Math.sin(turnAngle)
  const turnedDepth = depth * Math.cos(turnAngle) - across * Math.sin(turnAngle)
  const leanedDown =
    down * Math.cos(leanAngle) - turnedDepth * Math.sin(leanAngle)
  const leanedDepth =
    down * Math.sin(leanAngle) + turnedDepth * Math.cos(leanAngle)
  const scale = viewingDistance / (viewingDistance + pushedBack - leanedDepth)

  return {
    x: width / 2 + turnedAcross * scale,
    y: height / 2 + leanedDown * scale,
    scale,
  }
}

// The new page lies upside down on the back until the plate has tipped over.
export function placeOnPlate(
  page: PageName,
  spot: Point,
  aboveFace: number,
  moment: BallMoment,
): PlatePoint {
  const depth = HALF_THICKNESS + aboveFace

  if (page == 'old') {
    return { ...spot, depth }
  }

  if (pickTippingEdge(moment) == 'left') {
    return { x: moment.width - spot.x, y: spot.y, depth: -depth }
  }

  return { x: spot.x, y: moment.height - spot.y, depth: -depth }
}

export function listPlateEdge(
  corner: number,
  { width, height }: SceneScreen,
): Point[] {
  const middles = [
    { x: width - corner, y: corner, start: -90 },
    { x: width - corner, y: height - corner, start: 0 },
    { x: corner, y: height - corner, start: 90 },
    { x: corner, y: corner, start: 180 },
  ]

  return middles.flatMap(function roundCorner({ x, y, start }) {
    return CORNER_STEPS.map(function placeStep(step) {
      const angle = ((start + step) * Math.PI) / 180

      return {
        x: x + Math.cos(angle) * corner,
        y: y + Math.sin(angle) * corner,
      }
    })
  })
}

const CORNER_STEPS = [0, 15, 30, 45, 60, 75, 90]

// The ball

export function findBall(moment: BallMoment): Ball {
  const { seconds } = moment
  const largeRadius = BALL_IN_HOLE * measureSize(moment)
  const comesOut = smoothen(readShare(seconds, 0.08, 0.26))
  const goesIn = smoothen(
    readShare(seconds, BALL_HOME_SECONDS - 0.16, BALL_HOME_SECONDS),
  )
  const lifted = comesOut * (1 - goesIn)

  return {
    ...findBallPlace(moment, lifted),
    radius: mix(BALL_IN_HOLE, largeRadius, lifted),
    lifted,
  }
}

function findBallMiddle(moment: BallMoment): PlatePoint {
  return findBallPlace(moment, 1).middle
}

function findBallPlace(
  moment: BallMoment,
  lifted: number,
): Pick<Ball, 'page' | 'spot' | 'middle'> {
  const { seconds } = moment
  const aboveFace = BALL_IN_HOLE * measureSize(moment) * lifted

  if (seconds < REACHES_EDGE) {
    const spot = rollToEdge(moment)
    const middle = placeOnPlate('old', spot, aboveFace, moment)

    return { page: 'old', spot, middle }
  }

  if (seconds < IS_AROUND_EDGE) {
    return rollAroundEdge(moment, aboveFace)
  }

  const spot = rollHome(moment)
  const middle = placeOnPlate('new', spot, aboveFace, moment)

  return { page: 'new', spot, middle }
}

// Where the ball leaves the old page.
function findEdgeSpot(moment: BallMoment): Point {
  const { button, height } = moment

  switch (pickTippingEdge(moment)) {
    case 'bottom':
      return { x: button.x - measureSideWay(moment), y: height }

    case 'top':
      return { x: button.x - measureSideWay(moment), y: 0 }

    case 'left':
      return { x: 0, y: height * 0.62 }
  }
}

// How far the ball goes to the side on its way up or down.
function measureSideWay({ width, button }: SceneScreen): number {
  return Math.min(width * 0.53, button.x * 0.6, 460)
}

function rollToEdge(moment: BallMoment): Point {
  const { button, height, width, seconds } = moment
  const rolled = readShare(seconds, LEAVES_HOLE, REACHES_EDGE) ** 1.75
  const edgeSpot = findEdgeSpot(moment)
  const sideWay = button.x - edgeSpot.x
  const wayDown = height - button.y

  switch (pickTippingEdge(moment)) {
    case 'bottom':
      return followBends(
        [
          button,
          { x: button.x + 6, y: button.y + wayDown * 0.32 },
          { x: button.x - sideWay * 0.89, y: button.y + wayDown * 0.53 },
          edgeSpot,
        ],
        rolled,
      )

    // First it rolls down, then the plate tips the other way and takes it along.
    case 'top':
      return followBends(
        [
          button,
          { x: button.x - sideWay * 0.1, y: button.y + wayDown * 0.42 },
          { x: button.x - sideWay, y: button.y + wayDown * 0.42 },
          edgeSpot,
        ],
        rolled,
      )

    case 'left':
      return followBends(
        [
          button,
          { x: button.x - 10, y: button.y + wayDown * 0.32 },
          { x: width * 0.5, y: height * 0.66 },
          edgeSpot,
        ],
        rolled,
      )
  }
}

function rollAroundEdge(moment: BallMoment, aboveFace: number) {
  const { seconds, height, width } = moment
  const around = readShare(seconds, REACHES_EDGE, IS_AROUND_EDGE) * Math.PI
  const distance = HALF_THICKNESS + aboveFace
  const depth = distance * Math.cos(around)
  const beyond = distance * Math.sin(around)
  const edgeSpot = findEdgeSpot(moment)
  let page: PageName = 'old'
  let spot = edgeSpot

  if (depth < 0) {
    page = 'new'
    spot = turnToNewPage(edgeSpot, moment)
  }

  switch (pickTippingEdge(moment)) {
    case 'bottom':
      return {
        page,
        spot,
        middle: { x: edgeSpot.x, y: height + beyond, depth },
      }

    case 'top':
      return { page, spot, middle: { x: edgeSpot.x, y: -beyond, depth } }

    case 'left':
      return {
        page,
        spot: { x: keepBetween(spot.x, 0, width), y: spot.y },
        middle: { x: -beyond, y: edgeSpot.y, depth },
      }
  }
}

function turnToNewPage({ x, y }: Point, moment: BallMoment): Point {
  if (pickTippingEdge(moment) == 'left') {
    return { x: moment.width - x, y }
  }

  return { x, y: moment.height - y }
}

function rollHome(moment: BallMoment): Point {
  const { button, height, width, seconds } = moment
  const left = 1 - readShare(seconds, IS_AROUND_EDGE, BALL_HOME_SECONDS)
  const rolled = 1 - left ** 1.7
  const start = turnToNewPage(findEdgeSpot(moment), moment)
  const sideWay = button.x - start.x
  const lowest = Math.min(button.y + height * 0.42, height * 0.86)

  switch (pickTippingEdge(moment)) {
    case 'bottom':
      return followBends(
        [
          start,
          { x: start.x - sideWay * 0.1, y: lowest - height * 0.06 },
          { x: button.x + 10, y: lowest },
          button,
        ],
        rolled,
      )

    case 'top':
      return followBends(
        [
          start,
          { x: start.x + sideWay * 0.1, y: mix(height, button.y, 0.6) },
          { x: button.x - sideWay * 0.6, y: button.y - height * 0.06 },
          button,
        ],
        rolled,
      )

    case 'left':
      return followBends(
        [
          start,
          { x: width * 0.28, y: height * 0.72 },
          { x: width * 0.2, y: height * 0.12 },
          button,
        ],
        rolled,
      )
  }
}

function followBends(
  [from, firstBend, secondBend, to]: readonly [Point, Point, Point, Point],
  share: number,
): Point {
  const early = mixPoints(from, firstBend, share)
  const middle = mixPoints(firstBend, secondBend, share)
  const late = mixPoints(secondBend, to, share)

  return mixPoints(
    mixPoints(early, middle, share),
    mixPoints(middle, late, share),
    share,
  )
}
