import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import {
  drawLine,
  readShare,
  round,
  shake,
  smoothen,
  writePoint,
} from './scene-motion'
import { drawBear } from './skater-bear'
import {
  BACK_IN_BUTTON,
  CUT_THROUGH,
  findBear,
  findOnCut,
  listCutPoints,
  type SkatingBear,
} from './skater-story'
import type { Point } from './spread-outlines'
import type {
  PageBoard,
  PageName,
  PagePiece,
  PlacedSceneMoment,
  ScenePicture,
  SceneScreen,
  SceneShape,
} from './theme-scene'

interface Halves {
  // 0 is the whole page, 1 is both halves off the screen.
  apart: number
  // From the right edge to the left one. Both halves have the same.
  cutLine: Point[]
}

const SECONDS_TO_DARK = 2.1
const SECONDS_TO_LIGHT = 1.98

const LINE = 1.5
const INK_ON_ICE = '#101012'
const EDGE_OF_PAGE = 'rim'
const CUT_STEPS = 96
const HALVES_CLOSED = 0.62
const HALVES_GONE = 0.995

// A bear on skates jumps out of the button and cuts the light page in two with
// one curve. For the day it skates the seam shut again.
export const skaterScene = makePlayable({
  name: 'skater',
  secondsToDark: SECONDS_TO_DARK,
  secondsToLight: SECONDS_TO_LIGHT,
  secondPress: 'turns-back',
  draw: drawSkaterScene,

  // The light page is in two halves. It is the old one, and later the new one.
  furtherCopies: { old: 1, new: 1 },
})

function drawSkaterScene(moment: PlacedSceneMoment): ScenePicture {
  const seconds = readSeconds(moment)
  const bear = findBear(seconds, moment)

  const halves = {
    apart: findHalvesApart(seconds, moment.isGettingDark),
    cutLine: listCutLine(moment, 1),
  }

  const seam: SceneShape[] = []

  if (halves.apart < 0.02 && seconds > 0 && bear.cutShare > 0.005) {
    seam.push({
      path: drawLine(listCutLine(moment, Math.min(bear.cutShare, 1))),
      stroke: INK_ON_ICE,
      strokeWidth: LINE,
    })
  }

  const figure = drawShownBear(seconds, bear, moment)
  const edges = drawEdges(halves, moment)
  let behindButton: SceneShape[] = []
  let beforeButton = figure

  if (bear.isBehindButton) {
    behindButton = figure
    beforeButton = []
  }

  const { dayButton, nightButton } = drawTurningButton(seconds, moment)

  return {
    pieces: layHalves(halves, moment),
    art: [
      {
        place: 'over-both',
        theme: 'light',
        shapes: [...edges, ...seam, ...behindButton, ...dayButton],
      },
      {
        place: 'over-both',
        theme: 'dark',
        shapes: [...nightButton, ...beforeButton],
      },
    ],
  }
}

function readSeconds({ action, isGettingDark }: PlacedSceneMoment): number {
  if (action.kind != 'pressed') {
    return 0
  }

  if (isGettingDark) {
    return action.time * SECONDS_TO_DARK
  }

  return action.time * SECONDS_TO_LIGHT
}

// The page in two halves

function findHalvesApart(seconds: number, isGettingDark: boolean): number {
  if (isGettingDark) {
    return readShare(seconds, CUT_THROUGH - 0.02, 1.04) ** 1.9
  }

  if (seconds > 0.9) {
    return 0
  }

  const closed = readShare(seconds, 0.16, HALVES_CLOSED)
  const bounce = shake({
    secondsSince: seconds - HALVES_CLOSED,
    calming: 9,
    swingsPerSecond: 3.6,
  })

  return (1 - closed) ** 1.7 + 0.012 * Math.max(bounce, 0)
}

function listCutLine(screen: SceneScreen, share: number): Point[] {
  const cut = listCutPoints(screen)

  return [...Array(CUT_STEPS + 1).keys()].map(function placeOnCut(step) {
    return findOnCut(cut, (step / CUT_STEPS) * share)
  })
}

function layHalves(halves: Halves, moment: PlacedSceneMoment): PagePiece[] {
  let lightPage: PageName = 'new'
  let darkPage: PageName = 'old'

  if (moment.isGettingDark) {
    lightPage = 'old'
    darkPage = 'new'
  }

  if (halves.apart == 0) {
    return [{ page: lightPage }]
  }

  if (halves.apart >= HALVES_GONE) {
    return [{ page: darkPage }]
  }

  const { width, height } = moment
  const { cutLine } = halves
  const upperBoard = moveUpperHalf(halves.apart, moment)
  const lowerBoard = moveLowerHalf(halves.apart, moment)

  return [
    { page: darkPage },
    {
      page: lightPage,
      board: upperBoard,
      cut: {
        kind: 'cut',
        outline: [{ x: 0, y: 0 }, { x: width, y: 0 }, ...cutLine],
        phoneCut: cutBesideLine(cutLine, -1),
      },
    },
    {
      page: lightPage,
      board: lowerBoard,
      cut: {
        kind: 'cut',
        outline: [...cutLine, { x: 0, y: height }, { x: width, y: height }],
        phoneCut: cutBesideLine(cutLine, 1),
      },
    },
  ]
}

function moveUpperHalf(apart: number, { height }: SceneScreen): PageBoard {
  return {
    kind: 'board',
    pin: { x: 0, y: 0 },
    x: -30 * apart,
    y: -height * 0.96 * apart,
    angle: -5 * apart,
    lean: 0,
  }
}

function moveLowerHalf(
  apart: number,
  { width, height }: SceneScreen,
): PageBoard {
  return {
    kind: 'board',
    pin: { x: width, y: height },
    x: 26 * apart,
    y: height * 0.92 * apart,
    angle: 7 * apart,
    lean: 0,
  }
}

// A straight cut that stays inside one half: -1 is the upper one, 1 the lower.
function cutBesideLine(cutLine: Point[], side: 1 | -1) {
  const start = cutLine.at(0) ?? { x: 0, y: 0 }
  const end = cutLine.at(-1) ?? start
  const length = Math.hypot(end.x - start.x, end.y - start.y) || 1
  const arrow = {
    x: (side * (end.y - start.y)) / length,
    y: (side * (start.x - end.x)) / length,
  }

  let through = start

  for (const point of cutLine) {
    const along =
      (point.x - through.x) * arrow.x + (point.y - through.y) * arrow.y

    if (along > 0) {
      through = point
    }
  }

  return { kind: 'line', through, arrow } as const
}

// Paper has a thin edge, seen only while the halves are apart.
function drawEdges(
  { apart, cutLine }: Halves,
  moment: SceneScreen,
): SceneShape[] {
  if (apart == 0 || apart >= HALVES_GONE) {
    return []
  }

  const boards = [moveUpperHalf(apart, moment), moveLowerHalf(apart, moment)]

  return boards.map(function drawEdge({ x, y, angle, pin }) {
    const turn = `rotate(${round(angle)} ${writePoint(pin)})`

    return {
      path: drawLine(cutLine),
      transform: `translate(${writePoint({ x, y })}) ${turn}`,
      stroke: EDGE_OF_PAGE,
      strokeWidth: LINE,
    }
  })
}

// The bear and its button

function drawShownBear(
  seconds: number,
  { pose }: SkatingBear,
  { isGettingDark, promise }: PlacedSceneMoment,
): SceneShape[] {
  let comesBackAt = BACK_IN_BUTTON.day

  if (isGettingDark) {
    comesBackAt = BACK_IN_BUTTON.night
  }

  const isOnItsWay = seconds > 0.02 && seconds < comesBackAt
  const isPeeking = seconds <= 0.02 && promise.calm > 0.02

  if (isOnItsWay || isPeeking) {
    return drawBear(pose)
  }

  return []
}

// The button of the day fades into the one of the night.
function drawTurningButton(
  seconds: number,
  { button, isGettingDark, isMirrored }: PlacedSceneMoment,
) {
  let turnsAt = 0.44
  let sceneSeconds = SECONDS_TO_LIGHT
  let landsAt = BACK_IN_BUTTON.day - 0.02

  if (isGettingDark) {
    turnsAt = 0.86
    sceneSeconds = SECONDS_TO_DARK
    landsAt = BACK_IN_BUTTON.night - 0.02
  }

  const share = smoothen(readShare(seconds, turnsAt, turnsAt + 0.2))
  let turned = 1 - share
  let rotation = 40 * Math.sin(share * Math.PI)

  if (isGettingDark) {
    turned = share
    rotation = -rotation
  }

  const jumpedOff = shake({
    secondsSince: seconds - 0.04,
    calming: 12,
    swingsPerSecond: 3.4,
  })
  const landed = shake({
    secondsSince: seconds - landsAt,
    calming: 11,
    swingsPerSecond: 3.4,
  })
  const calmedDown = 1 - readShare(seconds, sceneSeconds - 0.1, sceneSeconds)
  const squeezed = (0.1 * jumpedOff + 0.14 * landed) * calmedDown

  const shapes = drawRoundButton({
    place: button,
    turned,
    isMirrored,
    rotation,
    wide: 1 + squeezed,
    high: 1 - squeezed,
  })

  return {
    dayButton: shapes.map(function hideUnderNight(shape) {
      return { ...shape, opacity: Number(turned < 1) }
    }),
    nightButton: shapes.map(function fadeIn(shape) {
      return { ...shape, opacity: turned }
    }),
  }
}
