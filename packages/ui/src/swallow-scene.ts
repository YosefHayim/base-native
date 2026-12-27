import { findDrawingSize } from './figure-parts'
import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import {
  clamp,
  drawLine,
  followCurve,
  mix,
  mixPoints,
  readShare,
  round,
  settle,
  shake,
  slowDown,
  smoothen,
  toDegrees,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  layPages,
  type PlacedSceneMoment,
  type SceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
  type UpperPage,
} from './theme-scene'

// The light page as a sheet that is taken by its upper corner.
interface Sheet {
  flat: Point[]
  turned: Point[]
  bendMiddle: Point
  towardsCorner: Point
  curl: number
}

interface Swallow extends Point {
  // In degrees, 0 looks to the right.
  heading: number
  // 0 is folded, 1 is wide open.
  openWings: number
  scale: number
  abovePage: number
}

const SCENE_SECONDS = 2.15
const LARGEST_CURL = 46
const SHEET_STEP = 6
const LINE = 1.5
const PAPER = '#ffffff'
const FEATHER = '#101012'
const THROAT = '#d4683f'
const WAITING_SHEET = 'fill'
const BIRD_SIZE_ON_PHONE = 1.35

// A swallow flies out of the button, takes the light page by its corner and peels
// it off the dark one. Later it brings the page back and lays it down.
export const swallowScene = makePlayable({
  name: 'swallow',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawSwallowScene,
})

function drawSwallowScene(moment: PlacedSceneMoment): ScenePicture {
  const { action, isGettingDark, promise } = moment
  const goneAt = findPullWhenGone(moment)
  let seconds = 0

  if (action.kind == 'pressed') {
    seconds = action.time * SCENE_SECONDS
  }

  let pulled = pullForNight(seconds, promise.calm, goneAt)
  let bird = flyForNight(seconds, pulled, moment)

  if (isGettingDark == false) {
    pulled = pullForDay(seconds, goneAt)
    bird = flyForDay(seconds, pulled, moment)
  }

  const sheet = curlSheet(pulled, moment)
  const upperPage = showSheet(sheet, pulled, goneAt)
  const overBoth: SceneShape[] = []

  if (upperPage.kind == 'cut' && sheet != null) {
    overBoth.push(...drawTurnedSheet(sheet))
  }

  if (upperPage.kind == 'gone' && isGettingDark == false) {
    overBoth.push(...drawWaitingCorner(promise.calm, moment.height))
  }

  if (seconds > 0) {
    overBoth.push(...drawSwallow(bird))
  }

  return {
    pieces: layPages(pickPageOnTop(isGettingDark), upperPage),
    art: [...drawButtons(seconds, moment), drawOverBoth(overBoth)],
  }
}

function drawOverBoth(shapes: SceneShape[]) {
  return { place: 'over-both', theme: 'light', shapes } as const
}

function pickPageOnTop(isGettingDark: boolean) {
  if (isGettingDark) {
    return 'old'
  }

  return 'new'
}

// Pulling the sheet

function pullForNight(seconds: number, hover: number, goneAt: number): number {
  const tension = 26 * smoothen(readShare(seconds, 0.28, 0.4))
  const flight = readShare(seconds, 0.36, 0.98) ** 2.1 * goneAt

  return Math.max(tension, 34 * hover) + flight
}

function pullForDay(seconds: number, goneAt: number): number {
  if (seconds < 0.96) {
    return goneAt * (1 - readShare(seconds, 0.34, 0.96)) ** 2
  }

  // The corner springs up once more before it lies flat.
  return 50 * Math.sin(readShare(seconds, 0.97, 1.27) * Math.PI)
}

const STEEPEST_PULL = 58
const FLATTEST_PULL = 37

function findPullAngle(pulled: number): number {
  const steepness = smoothen(clamp(pulled / 900, 0, 1))

  return (mix(FLATTEST_PULL, STEEPEST_PULL, steepness) * Math.PI) / 180
}

// Where the corner is that the bird holds.
function findGrip(pulled: number, width: number): Point {
  const angle = findPullAngle(pulled)

  return { x: width - Math.cos(angle) * pulled, y: Math.sin(angle) * pulled }
}

// Folded over, the sheet has to be pulled twice as far as it's long.
function findPullWhenGone({ width, height }: SceneScreen): number {
  const angle = (STEEPEST_PULL * Math.PI) / 180
  const longestWay = Math.cos(angle) * width + Math.sin(angle) * height

  return longestWay * 2.13
}

function showSheet(
  sheet: Sheet | null,
  pulled: number,
  goneAt: number,
): UpperPage {
  if (sheet == null) {
    return { kind: 'whole' }
  }

  if (sheet.flat.length < 3 || pulled > goneAt - 5) {
    return { kind: 'gone' }
  }

  return {
    kind: 'cut',
    outline: sheet.flat,
    phoneCut: {
      kind: 'line',
      through: {
        x: sheet.bendMiddle.x + sheet.towardsCorner.x * sheet.curl,
        y: sheet.bendMiddle.y + sheet.towardsCorner.y * sheet.curl,
      },
      arrow: { x: -sheet.towardsCorner.x, y: -sheet.towardsCorner.y },
    },
  }
}

// The sheet bends over an invisible roll. What passed the roll lies upside down.
function curlSheet(
  pulled: number,
  { width, height }: SceneScreen,
): Sheet | null {
  if (pulled < 0.5) {
    return null
  }

  const corner = { x: width, y: 0 }
  const grip = findGrip(pulled, width)
  const towardsCorner = {
    x: (corner.x - grip.x) / pulled,
    y: (corner.y - grip.y) / pulled,
  }
  const curl = Math.min(pulled * 0.146, LARGEST_CURL)
  const lifted = (pulled + Math.PI * curl) / 2
  const highestBend = (Math.PI * curl) / 2

  function measureLift(point: Point) {
    const besideCorner =
      (point.x - corner.x) * towardsCorner.x +
      (point.y - corner.y) * towardsCorner.y

    return besideCorner + lifted
  }

  function bend(point: Point): Point {
    const lift = measureLift(point)

    if (lift <= 0) {
      return point
    }

    let newLift = Math.PI * curl - lift

    if (lift < Math.PI * curl) {
      newLift = curl * Math.sin(lift / curl)
    }

    return {
      x: point.x + towardsCorner.x * (newLift - lift),
      y: point.y + towardsCorner.y * (newLift - lift),
    }
  }

  const edge = listSheetEdge(width, height)
  const flat: Point[] = []
  const turnedAfterFlat: Point[] = []
  const turnedBeforeFlat: Point[] = []

  // The walk around the sheet starts in the lifted corner, so the turned part
  // comes in two pieces.
  function addTurned(point: Point) {
    if (flat.length == 0) {
      turnedBeforeFlat.push(point)
    } else {
      turnedAfterFlat.push(point)
    }
  }

  for (const [place, point] of edge.entries()) {
    const nextPoint = edge[(place + 1) % edge.length] ?? point
    const lift = measureLift(point)
    const nextLift = measureLift(nextPoint)

    if (lift <= highestBend) {
      flat.push(bend(point))
    } else {
      addTurned(bend(point))
    }

    if ((lift - highestBend) * (nextLift - highestBend) < 0) {
      const share = (highestBend - lift) / (nextLift - lift)
      const crossing = bend(mixPoints(point, nextPoint, share))

      addTurned(crossing)
      flat.push(crossing)
    }
  }

  return {
    flat,
    turned: [...turnedAfterFlat, ...turnedBeforeFlat],
    curl,
    towardsCorner,
    bendMiddle: {
      x: corner.x + towardsCorner.x * (curl - lifted),
      y: corner.y + towardsCorner.y * (curl - lifted),
    },
  }
}

function listSheetEdge(width: number, height: number): Point[] {
  const corners = [
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
    { x: 0, y: 0 },
  ]

  return corners.flatMap(function walkAlongSide(corner, place) {
    const nextCorner = corners[(place + 1) % corners.length] ?? corner
    const length = Math.hypot(nextCorner.x - corner.x, nextCorner.y - corner.y)
    const steps = Math.ceil(length / SHEET_STEP)

    return [...Array(steps).keys()].map(function placeStep(step) {
      return mixPoints(corner, nextCorner, step / steps)
    })
  })
}

// The back of the sheet with its soft shadow.
function drawTurnedSheet(sheet: Sheet): SceneShape[] {
  if (sheet.turned.length < 3) {
    return []
  }

  const { bendMiddle, towardsCorner, curl } = sheet
  const path = `${drawLine(sheet.turned)}Z`
  const shadowPlace = {
    x: -towardsCorner.x * curl * 0.16,
    y: -towardsCorner.y * curl * 0.16 + curl * 0.1,
  }

  const shadows = SHADOW_WIDTHS.map(function drawShadow(width): SceneShape {
    return {
      path,
      transform: `translate(${writePoint(shadowPlace)})`,
      stroke: '#000000',
      strokeWidth: (width * curl) / LARGEST_CURL,
      opacity: 0.018,
    }
  })

  return [
    ...shadows,
    {
      path,
      fill: {
        from: bendMiddle,
        to: {
          x: bendMiddle.x - towardsCorner.x * curl * 5,
          y: bendMiddle.y - towardsCorner.y * curl * 5,
        },
        stops: LIGHT_ON_PAPER,
      },
    },
  ]
}

const SHADOW_WIDTHS = [4, 9, 14, 20, 26, 32, 38, 45]

const LIGHT_ON_PAPER = [
  { offset: 0, color: 'rim' },
  { offset: 0.16, color: 'page' },
  { offset: 0.3, color: 'page' },
  { offset: 0.62, color: 'fill' },
  { offset: 1, color: 'fill' },
] as const

// At night the sheet waits outside. Pointing at the moon lets its corner look in.
function drawWaitingCorner(hover: number, height: number): SceneShape[] {
  if (hover < 0.02) {
    return []
  }

  const reach = 46 * hover
  const top = `0 ${round(height - reach * 1.5)}`
  const bend = `${round(reach * 0.35)} ${round(height - reach * 0.75)}`

  return [
    {
      path: `M${top}Q${bend} ${round(reach)} ${height}L0 ${height}Z`,
      fill: WAITING_SHEET,
    },
  ]
}

// The bird

function flapWings(seconds: number, beatsPerSecond: number): number {
  return 0.7 + 0.3 * Math.sin(seconds * beatsPerSecond * Math.PI * 2)
}

function findHeading(from: Point, to: Point): number {
  return toDegrees(Math.atan2(to.y - from.y, to.x - from.x))
}

// Follows a curve and looks where it flies.
function flyAlong(
  curve: { from: Point; bend: Point; to: Point },
  share: number,
) {
  const now = followCurve(curve, share)

  return { ...now, heading: findHeading(now, followCurve(curve, share + 0.02)) }
}

// The bird flies a little ahead of the corner in its beak.
function flyAhead(grip: Point, heading: number, size: number): Point {
  const angle = (heading * Math.PI) / 180
  const ahead = 25 * size

  return {
    x: grip.x + Math.cos(angle) * ahead,
    y: grip.y + Math.sin(angle) * ahead,
  }
}

function findBirdSize(screen: SceneScreen): number {
  return BIRD_SIZE_ON_PHONE * findDrawingSize(screen)
}

function flyForNight(
  seconds: number,
  pulled: number,
  moment: SceneMoment,
): Swallow {
  const { button, width, height } = moment
  const size = findBirdSize(moment)
  const corner = { x: width - 35 * size, y: 30 * size }

  if (seconds < 0.3) {
    const flown = smoothen(readShare(seconds, -0.04, 0.3))
    const bend = { x: button.x - 74, y: button.y - 58 }

    return {
      ...flyAlong({ from: button, bend, to: corner }, flown),
      openWings: Math.min(0.25 + flown * 3, 0.95),
      scale: mix(0.2, size, slowDown(flown)),
      abovePage: 14 * flown,
    }
  }

  if (seconds < 1.02) {
    const grip = findGrip(pulled, width)
    const heading = findHeading(grip, findGrip(pulled + 30, width))
    const turningRound = smoothen(readShare(seconds, 0.3, 0.4))

    return {
      ...mixPoints(corner, flyAhead(grip, heading, size), turningRound),
      heading: mix(-6, heading - 360, turningRound),
      openWings: flapWings(seconds, 8),
      scale: size,
      abovePage: 16,
    }
  }

  const flown = 1 - (1 - readShare(seconds, 1.06, 1.66)) ** 1.7
  const folding = smoothen(readShare(seconds, 1.46, 1.68))
  const wayHome = {
    from: { x: -50, y: height * 0.62 },
    bend: { x: width * 0.62, y: height * 0.6 },
    to: button,
  }

  return {
    ...flyAlong(wayHome, flown),
    openWings: mix(flapWings(seconds, 5), 0, folding),
    scale: mix(size, 0, smoothen(readShare(seconds, 1.42, 1.74))),
    abovePage: 16,
  }
}

function flyForDay(
  seconds: number,
  pulled: number,
  moment: SceneMoment,
): Swallow {
  const { button, width, height } = moment
  const size = findBirdSize(moment)

  if (seconds < 0.36) {
    const flown = readShare(seconds, 0.02, 0.34) ** 1.4
    const wayOut = {
      from: button,
      bend: { x: button.x - 30, y: height * 0.55 },
      to: { x: -60, y: height * 0.82 },
    }

    return {
      ...flyAlong(wayOut, flown),
      openWings: Math.min(flown * 4, flapWings(seconds, 6)),
      scale: mix(0.2, size, slowDown(clamp(flown * 2.4, 0, 1))),
      abovePage: 16,
    }
  }

  const besideCorner = { x: width - 31 * size, y: 30 * size }

  if (seconds < 0.96) {
    const grip = findGrip(pulled, width)
    const heading = findHeading(findGrip(pulled + 30, width), grip)
    const landing = smoothen(clamp(1 - pulled / 190, 0, 1))

    return {
      ...mixPoints(flyAhead(grip, heading, size), besideCorner, landing),
      heading,
      openWings: flapWings(seconds, 8),
      scale: size,
      abovePage: 16,
    }
  }

  if (seconds < 1.32) {
    return hopOnCorner(seconds, besideCorner, size)
  }

  const homeward = smoothen(readShare(seconds, 1.32, 1.6))
  const turned = smoothen(readShare(seconds, 1.32, 1.46))
  const bend = { x: button.x - 46, y: button.y - 52 }
  const wayHome = { from: besideCorner, bend, to: button }

  return {
    ...followCurve(wayHome, homeward),
    heading: mix(-44, -230, turned) - 40 * homeward,
    openWings: mix(0.6, 0, homeward),
    scale: mix(size, 0, smoothen(readShare(seconds, 1.36, 1.64))),
    abovePage: 8 * (1 - homeward),
  }
}

// One hop presses the corner down.
function hopOnCorner(
  seconds: number,
  besideCorner: Point,
  size: number,
): Swallow {
  const hopping = readShare(seconds, 0.98, 1.26)
  const hop = Math.sin(hopping * Math.PI)
  const landed = shake({
    secondsSince: seconds - 1.26,
    calming: 14,
    swingsPerSecond: 5,
  })

  return {
    x: besideCorner.x - 22 * hop,
    y: besideCorner.y + 20 * hop,
    heading: mix(-37, -44, hopping),
    openWings: mix(0.95, 0.6, hopping),
    scale: size * (1 + 0.24 * hop - 0.11 * landed),
    abovePage: 6 + 24 * hop,
  }
}

// Seen from above, looking to the right.
function drawSwallow(bird: Swallow): SceneShape[] {
  const { x, y, heading, openWings, scale, abovePage } = bird

  if (scale < 0.03) {
    return []
  }

  const path = drawWingsAndTail(openWings)
  const turn = `rotate(${round(heading)}) scale(${round(scale)})`
  const shadowPlace = { x: x + abovePage * 0.5, y: y + abovePage }
  const transform = `translate(${writePoint({ x, y })}) ${turn}`

  return [
    {
      path,
      transform: `translate(${writePoint(shadowPlace)}) ${turn}`,
      fill: '#000000',
      opacity: 0.09,
    },
    {
      path,
      transform,
      fill: PAPER,
      stroke: FEATHER,
      strokeWidth: LINE / clamp(scale, 0.55, BIRD_SIZE_ON_PHONE),
    },
    { path: THROAT_PATCH, transform, fill: THROAT },
  ]
}

const THROAT_PATCH =
  'M12.6 -2.9C14.8 -2.2 15.8 -1 16.6 0C15.8 1 14.8 2.2 12.6 2.9C13.4 1 13.4 -1 12.6 -2.9Z'

function drawWingsAndTail(openWings: number): string {
  const tip = { x: mix(-21, 1, openWings), y: mix(4, 31, openWings) }
  const wrist = { x: mix(6, 14, openWings), y: mix(5, 15, openWings) }
  const back = { x: mix(-8, -3, openWings), y: mix(4.5, 11, openWings) }
  const backAtBody = { x: back.x, y: Math.min(back.y, 6) }
  const backBend = { x: back.x + 3, y: back.y + 4 }

  return [
    'M19 0C16.5 -1.2 15.5 -4.2 11.5 -4.6C10 -4.8 9 -5 8 -5.4',
    `Q${writeOtherSide(wrist)} ${writeOtherSide(tip)}`,
    `Q${writeOtherSide(backBend)} ${writeOtherSide(backAtBody)}`,
    'C-7 -4.4 -10 -3.4 -12 -2.8C-17 -4.4 -22 -6.4 -29 -7.6',
    'C-24 -4.4 -19 -1.8 -16.5 0C-19 1.8 -24 4.4 -29 7.6',
    `C-22 6.4 -17 4.4 -12 2.8C-10 3.4 -7 4.4 ${writePoint(backAtBody)}`,
    `Q${writePoint(backBend)} ${writePoint(tip)}Q${writePoint(wrist)} 8 5.4`,
    'C9 5 10 4.8 11.5 4.6C15.5 4.2 16.5 1.2 19 0Z',
  ].join('')
}

function writeOtherSide({ x, y }: Point): string {
  return writePoint({ x, y: -y })
}

// The buttons, one on each page

function drawButtons(
  seconds: number,
  { button, isGettingDark, isMirrored, promise }: PlacedSceneMoment,
): ScenePicture['art'] {
  const hover = promise.calm
  const leaving = smoothen(readShare(seconds, 0, 0.14))
  const base = { place: button, isMirrored }
  let landing = 1.64

  if (isGettingDark == false) {
    landing = 1.56
  }

  const back = settle({
    secondsSince: seconds - landing,
    calming: 9,
    swingsPerSecond: 2.2,
  })
  const landed = shake({
    secondsSince: seconds - landing + 0.02,
    calming: 10,
    swingsPerSecond: 3.2,
  })
  const size = 1 - 0.12 * landed
  const leavingSign = 1 - leaving + 0.1 * hover

  if (isGettingDark) {
    return [
      {
        place: 'on-old-page',
        theme: 'light',
        shapes: drawRoundButton({
          ...base,
          turned: leaving * 0.4,
          signScale: leavingSign,
          rotation: 20 * hover,
        }),
      },
      {
        place: 'on-new-page',
        theme: 'dark',
        shapes: drawRoundButton({
          ...base,
          turned: 1,
          signScale: back,
          rotation: -50 * (1 - back),
          wide: size,
          high: size,
        }),
      },
    ]
  }

  return [
    {
      place: 'on-old-page',
      theme: 'dark',
      shapes: drawRoundButton({
        ...base,
        turned: 1,
        signScale: leavingSign,
        rotation: -18 * hover,
      }),
    },
    {
      place: 'on-new-page',
      theme: 'light',
      shapes: drawRoundButton({
        ...base,
        turned: 0,
        signScale: back,
        rotation: 60 * (1 - back),
        wide: size,
        high: size,
      }),
    },
  ]
}
