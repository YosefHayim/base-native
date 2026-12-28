import {
  drawEye,
  FIGURE_LINE,
  findFigureSize,
  findStandingHeight,
  placeFigure,
} from './figure-parts'
import { drawOctopusArm, type OctopusArm } from './octopus-arms'
import { cutCloth, drawCreases } from './octopus-cloth'
import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import {
  drawOval,
  mix,
  readShare,
  readTrack,
  round,
  settle,
  shake,
  slowDown,
  type Track,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  layPages,
  type PageName,
  type PlacedSceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
  type UpperPage,
} from './theme-scene'

interface OctopusStory {
  // 0 waits behind the button, 1 is all out.
  out: Track
  high: Track
  wide: Track
  lean: Track
  openEyes: Track
  curledArms: Track
  lookAcross: Track
  lookDown: Track
}

const SECONDS_TO_DARK = 1.7
const SECONDS_TO_LIGHT = 1.95

const ARMS = [0, 1, 2, 3, 4, 5, 6, 7]
const SLIPPING_ARM = 5

// Which arm pulls first: never two neighbors one after the other.
const PULL_TURNS = [7, 4, 6, 1, 3, 0, 5, 2]

const CHEEK = '#d4683f'
const HEAD_HEIGHT = 53

const GATHERING: OctopusStory = {
  out: [
    [0.02, 0],
    [0.26, 1, 'overshoot'],
    [1.36, 1],
    [1.62, 0],
  ],
  high: [
    [0.24, 1],
    [0.44, 0.96],
    [0.6, 0.74],
    [0.74, 1.16],
    [0.92, 1],
    [1, 0.86],
    [1.14, 1.08],
    [1.28, 1],
  ],
  wide: [
    [0.92, 1],
    [1.02, 1.34],
    [1.14, 1.2],
    [1.28, 1],
  ],
  lean: [
    [0.4, 0],
    [0.6, -9],
    [0.76, 12],
    [1, 0],
  ],
  openEyes: [
    [0.42, 1],
    [0.58, 1.25],
    [0.84, 0.9],
    [0.92, 0.2, 'even'],
    [1.16, 0.2],
    [1.2, 1, 'even'],
  ],
  curledArms: [
    [0.04, 0],
    [0.22, 1],
    [0.96, 0],
    [1.02, 0],
    [1.2, 1, 'overshoot'],
    [1.38, 1],
    [1.56, 0],
  ],
  lookAcross: [
    [0.16, 0],
    [0.3, -1],
    [1.1, -1],
    [1.24, 0],
  ],
  lookDown: [
    [0.16, 0],
    [0.3, 0.7],
    [1.1, 0.7],
    [1.24, 0],
  ],
}

const SPREADING: OctopusStory = {
  out: [
    [0.02, 0],
    [0.24, 1, 'overshoot'],
    [1.62, 1],
    [1.88, 0],
  ],
  high: [
    [0.12, 1],
    [0.24, 0.8],
    [0.4, 1.12],
    [0.6, 1],
    [0.88, 1],
    [0.95, 1.16],
    [1.1, 1],
    [1.2, 0.88],
    [1.38, 1.04],
    [1.5, 1],
  ],
  wide: [
    [0, 1.2],
    [0.24, 1.26],
    [0.4, 0.94],
    [0.6, 1],
  ],
  lean: [
    [0.86, 0],
    [1.02, -8],
    [1.14, -10],
    [1.32, 11],
    [1.5, 0],
  ],
  openEyes: [
    [0.12, 1],
    [0.86, 1],
    [0.93, 1.3],
    [1.16, 1.2],
    [1.34, 0.9],
    [1.42, 0.2, 'even'],
    [1.6, 0.2],
  ],
  curledArms: [
    [0.04, 0],
    [0.22, 1],
    [1.72, 1],
    [1.86, 0],
  ],
  lookAcross: [
    [0.16, 0],
    [0.3, -1],
    [0.6, 0.6],
    [0.86, 0.4],
    [0.94, -1],
    [1.4, -1],
    [1.56, 0],
  ],
  lookDown: [
    [0.16, 0],
    [0.3, 0.7],
    [0.6, 0],
    [0.86, 0],
    [0.94, 1],
    [1.4, 1],
    [1.56, 0],
  ],
}

// One end of the light page slips away. The arm sees it late, runs after it and
// brings it back.
const SLIPPED_CLOTH: Track = [
  [0.86, 0],
  [0.99, 0.42, 'slow-down'],
  [1.12, 0.36],
  [1.32, -0.03],
  [1.42, 0],
]

const SLIPPED_ARM: Track = [
  [0.98, 0],
  [1.12, 0.36],
  [1.32, -0.03],
  [1.42, 0],
]

const LETTING_GO: Track = [
  [1.44, 0],
  [1.74, 1],
]

// An octopus takes the hem of the light page with eight arms and bunches it up in
// the button. Later it spreads the page out again, and one end slips away.
export const octopusScene = makePlayable({
  name: 'octopus',
  secondsToDark: SECONDS_TO_DARK,
  secondsToLight: SECONDS_TO_LIGHT,
  secondPress: 'turns-back',
  draw: drawOctopusScene,
})

function drawOctopusScene(moment: PlacedSceneMoment): ScenePicture {
  if (moment.isGettingDark) {
    return drawGathering(moment)
  }

  return drawSpreading(moment)
}

function drawGathering(moment: PlacedSceneMoment): ScenePicture {
  const seconds = readSeconds(moment, SECONDS_TO_DARK)
  const leaving = 1 - readShare(seconds, 0, 0.14)
  const coming = settle({
    secondsSince: seconds - 1.02,
    calming: 9,
    swingsPerSecond: 2.2,
  })
  const swallowed = shake({
    secondsSince: seconds - 0.98,
    calming: 9,
    swingsPerSecond: 3,
  })

  return drawPicture(moment, {
    pageOnTop: 'old',
    ...gatherWithArms(seconds),
    seconds,
    story: GATHERING,
    signs: { leaving, coming },
    swallowed,
  })
}

function drawSpreading(moment: PlacedSceneMoment): ScenePicture {
  const seconds = readSeconds(moment, SECONDS_TO_LIGHT)
  const leaving = 1 - readShare(seconds, 0, 0.14)
  const coming = settle({
    secondsSince: seconds - 0.3,
    calming: 9,
    swingsPerSecond: 2.2,
  })
  const swallowed = shake({
    secondsSince: seconds - 0.24,
    calming: 9,
    swingsPerSecond: 3,
  })

  return drawPicture(moment, {
    pageOnTop: 'new',
    ...spreadWithArms(seconds),
    seconds,
    story: SPREADING,
    signs: { leaving, coming },
    swallowed,
  })
}

function readSeconds(
  { action }: PlacedSceneMoment,
  sceneSeconds: number,
): number {
  if (action.kind == 'pressed') {
    return action.time * sceneSeconds
  }

  return 0
}

// The arms

interface ArmsAtWork {
  arms: OctopusArm[]
  // At each arm: 1 is a flat page, 0 is one that is all in the button.
  pageLeftAtArms: number[]
}

export function gatherWithArms(seconds: number): ArmsAtWork {
  return {
    arms: ARMS.map(function describeArm(position) {
      return gatherWithArm(position, seconds)
    }),
    pageLeftAtArms: ARMS.map(function readPageLeft(position) {
      return 1 - findPulled(position, seconds)
    }),
  }
}

export function spreadWithArms(seconds: number): ArmsAtWork {
  return {
    arms: ARMS.map(function describeArm(position) {
      return spreadWithArm(position, seconds)
    }),
    pageLeftAtArms: ARMS.map(function readPageLeft(position) {
      return findSpread(position, seconds)
    }),
  }
}

function findPulled(position: number, seconds: number): number {
  const turn = PULL_TURNS[position] ?? 0
  const start = 0.5 + turn * 0.022
  const end = 0.95 + turn * 0.004

  return readShare(seconds, start, end) ** 2.3
}

function gatherWithArm(position: number, seconds: number): OctopusArm {
  const turn = PULL_TURNS[position] ?? 0
  const start = 0.16 + turn * 0.018
  const reached = slowDown(readShare(seconds, start, start + 0.28))
  const tightening = readShare(seconds, start + 0.28, start + 0.4)

  return {
    position,
    reach: reached * (1 - findPulled(position, seconds)),
    slack: 1 - tightening,
    grip: reached,
  }
}

function findSpreadWithoutSlip(position: number, seconds: number): number {
  const secondsSince = seconds - 0.24 - position * 0.02
  const spread = settle({ secondsSince, calming: 9.5, swingsPerSecond: 1.5 })

  // Once it covers the screen, the page doesn't swing back into it.
  if (secondsSince > 0.4) {
    return Math.max(spread, 1)
  }

  return spread
}

function findSpread(position: number, seconds: number): number {
  const spread = findSpreadWithoutSlip(position, seconds)

  if (position == SLIPPING_ARM) {
    return spread - readTrack(SLIPPED_CLOTH, seconds)
  }

  return spread
}

function spreadWithArm(position: number, seconds: number): OctopusArm {
  const letGo = readTrack(LETTING_GO, seconds)
  let reach = findSpreadWithoutSlip(position, seconds)

  if (position == SLIPPING_ARM) {
    reach -= readTrack(SLIPPED_ARM, seconds)
  }

  return { position, reach: reach * (1 - letGo), slack: letGo, grip: 1 - letGo }
}

// The picture

interface OctopusMoment extends ArmsAtWork {
  pageOnTop: PageName
  seconds: number
  story: OctopusStory
  // How large the old and the new sign on the button are.
  signs: { leaving: number; coming: number }
  swallowed: number
}

function drawPicture(
  moment: PlacedSceneMoment,
  octopus: OctopusMoment,
): ScenePicture {
  const { isGettingDark, promise } = moment
  const { seconds, signs } = octopus
  const upperPage = showCloth(octopus, moment)
  const figure = drawFigure(moment, octopus)
  const size = octopus.swallowed * 0.16
  const button = {
    place: moment.button,
    isMirrored: moment.isMirrored,
    wide: 1 + size,
    high: 1 - size,
  }
  let oldSignScale = signs.leaving

  if (seconds == 0) {
    oldSignScale = 1 + 0.06 * promise.calm
  }

  const oldButton = drawRoundButton({
    ...button,
    turned: Number(isGettingDark == false),
    signScale: oldSignScale,
  })
  const newButton = drawRoundButton({
    ...button,
    turned: Number(isGettingDark),
    signScale: signs.coming,
  })
  let creases: SceneShape[] = []

  if (upperPage.kind == 'cut') {
    creases = drawCreases(octopus.pageLeftAtArms, moment)
  }

  if (isGettingDark) {
    return {
      pieces: layPages(octopus.pageOnTop, upperPage),
      art: [
        {
          place: 'on-old-page',
          theme: 'light',
          shapes: [...creases, ...figure, ...oldButton],
        },
        {
          place: 'on-new-page',
          theme: 'dark',
          shapes: [...figure, ...newButton],
        },
      ],
    }
  }

  return {
    pieces: layPages(octopus.pageOnTop, upperPage),
    art: [
      {
        place: 'on-old-page',
        theme: 'dark',
        shapes: [...figure, ...oldButton],
      },
      {
        place: 'on-new-page',
        theme: 'light',
        shapes: [...creases, ...figure, ...newButton],
      },
    ],
  }
}

function showCloth(
  { pageLeftAtArms, pageOnTop, seconds }: OctopusMoment,
  screen: SceneScreen,
): UpperPage {
  const isAllPulledIn = Math.max(...pageLeftAtArms) < 0.012
  const isAllSpread = pageOnTop == 'new' && seconds > 1.6
  const isStillFlat = pageOnTop == 'old' && Math.min(...pageLeftAtArms) == 1

  if (isAllSpread || isStillFlat) {
    return { kind: 'whole' }
  }

  if (isAllPulledIn) {
    return { kind: 'gone' }
  }

  return cutCloth(pageLeftAtArms, screen)
}

function drawFigure(
  moment: PlacedSceneMoment,
  { arms, seconds, story }: OctopusMoment,
): SceneShape[] {
  const { button, promise } = moment
  let lookingOut = 0

  if (seconds < 0.3) {
    lookingOut = promise.calm
  }

  const out = Math.max(readTrack(story.out, seconds), 0.84 * lookingOut)

  if (out < 0.02) {
    return []
  }

  const size = findFigureSize(moment)
  const standsAt = findStandingHeight({
    button,
    standsAt: -12,
    figureHeight: HEAD_HEIGHT * size,
  })
  const curled = Math.max(
    readTrack(story.curledArms, seconds),
    0.72 * lookingOut,
  )
  const body = {
    x: button.x,
    y: button.y + mix(10, standsAt, out) + 3,
    size,
    curled,
  }
  const look = {
    x: readTrack(story.lookAcross, seconds),
    y: readTrack(story.lookDown, seconds),
  }

  const head = placeFigure(drawHead(look, readTrack(story.openEyes, seconds)), {
    x: button.x,
    y: button.y + mix(10, standsAt, out),
    size: size * mix(0.32, 1, out),
    lean: readTrack(story.lean, seconds),
    wide: readTrack(story.wide, seconds),
    high: readTrack(story.high, seconds),
  })

  const drawnArms = arms.flatMap(function drawArm(arm) {
    return drawOctopusArm(arm, body, moment)
  })

  return [...drawnArms, ...head]
}

function drawHead(look: Point, openEyes: number): SceneShape[] {
  const face = { x: look.x * 3, y: look.y * 2.4 }
  const line = { stroke: 'ink', strokeWidth: FIGURE_LINE } as const
  const eye = {
    y: face.y - 19,
    size: 3.7,
    look,
    open: openEyes,
    ink: 'ink',
    glint: 'page',
  } as const
  const mouthY = round(face.y - 13.4)

  return [
    { path: HEAD, fill: 'page', ...line },
    { path: 'M-15.5 -38Q-12.5 -44.5 -6 -46', ...line },
    ...drawEye({ ...eye, x: face.x - 8.6 }),
    ...drawEye({ ...eye, x: face.x + 8.6 }),
    {
      path: `M${round(face.x - 2.6)} ${mouthY}Q${round(face.x)} ${round(mouthY + 2.6)} ${round(face.x + 2.6)} ${mouthY}`,
      ...line,
    },
    { path: drawCheek(face.x - 14.8, mouthY), fill: CHEEK },
    { path: drawCheek(face.x + 14.8, mouthY), fill: CHEEK },
  ]
}

function drawCheek(x: number, y: number): string {
  return drawOval({ x, y }, 2.1, 2.1)
}

const HEAD =
  'M-8 9C-11 -7 -25 -12 -25 -29C-25 -44 -14 -53 0 -53C14 -53 25 -44 25 -29C25 -12 11 -7 8 9Z'
