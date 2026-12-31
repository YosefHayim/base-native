import { keepBetween } from '../device/keep-between'
import { drawFishingLine, drawRod, SHORTEST_ROD } from './fishing-rod'
import {
  FISHING_THE_NIGHT,
  FISHING_THE_SUN,
  type FishingPose,
  pickFishingStory,
  poseFisher,
} from './fishing-story'
import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import {
  drawOval,
  mix,
  mixPoints,
  readShare,
  readTrack,
  round,
  shake,
  writePoint,
} from './scene-motion'
import { type Point, placeOnCircle } from './spread-outlines'
import { drawStickFigure } from './stick-figure'
import {
  layPages,
  type PlacedSceneMoment,
  type ScenePicture,
  type SceneShape,
  type UpperPage,
} from './theme-scene/theme-scene'

const LOOKS_OUT = 0.42
const PROMISE_ENDS_AT = 0.3
const EDGE_STEPS = 96
const SUN_RADIUS = 14
const SUN_COLOR = '#ffc53d'
const SUN_LINE = '#d98a14'

// The sun leaves the hook and becomes the sign of the button.
const SUN_FLIES_AT = 1.78
const SUN_LANDS_AT = 1.98

// He sits on the button and fishes. Something heavy bites, and with three heaves
// he pulls up the whole night, or the sun.
export const fishingScene = makePlayable({
  name: 'fishing',
  secondsToDark: FISHING_THE_NIGHT.end,
  secondsToLight: FISHING_THE_SUN.end,
  secondPress: 'turns-back',
  draw: drawFishingScene,
})

function drawFishingScene(moment: PlacedSceneMoment): ScenePicture {
  const { isGettingDark, promise } = moment
  const seconds = readSeconds(moment)
  let lookingOut = 0

  if (seconds < PROMISE_ENDS_AT) {
    lookingOut = LOOKS_OUT * promise.calm
  }

  const pose = poseFisher({
    screen: moment,
    isGettingDark,
    seconds,
    lookingOut,
    clockSeconds: promise.clockSeconds,
  })
  const upperPage = liftNewPage(moment, pose, seconds)
  const pieces = layPages('new', upperPage)

  if (isGettingDark) {
    return {
      pieces,
      art: [
        {
          place: 'on-old-page',
          theme: 'light',
          shapes: drawFisher(moment, pose, 0),
        },
        {
          place: 'on-new-page',
          theme: 'dark',
          shapes: drawFisher(moment, pose, 1),
        },
      ],
    }
  }

  const landed = readShare(seconds, SUN_LANDS_AT - 0.02, SUN_LANDS_AT + 0.1)

  return {
    pieces,
    art: [
      {
        place: 'on-old-page',
        theme: 'dark',
        shapes: drawFisher(moment, pose, 1),
      },
      {
        place: 'on-new-page',
        theme: 'light',
        shapes: drawFisher(moment, pose, 1 - landed),
      },
    ],
  }
}

function readSeconds({ action, isGettingDark }: PlacedSceneMoment): number {
  if (action.kind == 'pressed') {
    return action.time * pickFishingStory(isGettingDark).end
  }

  return 0
}

// The new page hangs on the hook like a heavy cloth, and lags behind at both sides.
export function liftNewPage(
  { width, height, isGettingDark }: PlacedSceneMoment,
  { line, size }: FishingPose,
  seconds: number,
): UpperPage {
  const story = pickFishingStory(isGettingDark)
  const freeEdge = readTrack(story.farEdge, seconds) * height

  if (seconds <= story.bite) {
    return { kind: 'gone' }
  }

  if (freeEdge < -WAVE_HEIGHT * size) {
    return { kind: 'whole' }
  }

  const hangingFrom = findHangingPoint(line.hook, isGettingDark, size)
  // While the hook carries the page, its sides hang lower than the hook.
  const carriedEdge = Math.max(freeEdge, hangingFrom.y + 14 * size)
  const torn = readShare(seconds, story.tornFreeAt, story.tornFreeAt + 0.18)
  const farEdge = mix(carriedEdge, freeEdge, torn)
  const highest = Math.min(hangingFrom.y, farEdge)

  const edge = [...Array(EDGE_STEPS + 1).keys()].map(function placeStep(step) {
    const x = findStepAcross(step, hangingFrom.x, width)
    const lifted = readLift(Math.abs(x - hangingFrom.x), width, isGettingDark)
    const wave = Math.sin(x * 0.016 + seconds * 9) * WAVE_HEIGHT * size
    const y = mix(farEdge, highest, lifted) + wave * (1 - lifted)

    return { x, y: Math.min(y, height + 40) }
  })

  const lowestEdge = edge.reduce(function findLowest(lowest, { y }) {
    return Math.max(lowest, y)
  }, 0)

  return {
    kind: 'cut',
    outline: [...edge, { x: width, y: height + 40 }, { x: 0, y: height + 40 }],
    phoneCut: {
      kind: 'line',
      through: { x: 0, y: lowestEdge },
      arrow: { x: 0, y: 1 },
    },
  }
}

const WAVE_HEIGHT = 5

// The middle step is always exactly at the hook, so its point is never cut off.
function findStepAcross(step: number, hookX: number, width: number): number {
  const half = EDGE_STEPS / 2

  if (step <= half) {
    return mix(0, hookX, step / half)
  }

  return mix(hookX, width, (step - half) / half)
}

// The night is a cloth with a point at the hook. Over the sun its top is soft.
function readLift(
  distance: number,
  width: number,
  isGettingDark: boolean,
): number {
  if (isGettingDark) {
    return Math.exp(-distance / keepBetween(width * 0.24, 90, 260))
  }

  const reach = keepBetween(width * 0.34, 120, 380)
  const softDistance = Math.hypot(distance, SOFT_TOP) - SOFT_TOP

  return Math.exp(-softDistance / reach)
}

const SOFT_TOP = 46

export function findHangingPoint(
  hook: Point,
  isGettingDark: boolean,
  size: number,
): Point {
  if (isGettingDark) {
    return { x: hook.x - 4 * size, y: hook.y + 9 * size }
  }

  // The sun and its rays lie in the light, not half in the dark.
  return { x: hook.x - 4 * size, y: hook.y - 14 * size }
}

function drawFisher(
  moment: PlacedSceneMoment,
  pose: FishingPose,
  turned: number,
): SceneShape[] {
  const seconds = readSeconds(moment)
  const button = drawStool(moment, pose, turned, seconds)

  if (pose.out < 0.02) {
    return button
  }

  const { body, hands } = drawStickFigure(pose.kid)
  let line: SceneShape[] = []

  if (pose.rod.length > SHORTEST_ROD) {
    line = drawFishingLine(pose.line, pose.size)
  }

  const catchOnHook = drawSun(moment, pose, seconds)
  const kid = [...body, ...drawRod(pose.rod), ...hands]

  if (pose.isBehindButton) {
    return [...line, ...kid, ...button, ...catchOnHook]
  }

  return [
    ...line,
    ...drawDrops(moment, pose, seconds),
    ...button,
    ...kid,
    ...catchOnHook,
  ]
}

function drawStool(
  { isMirrored, isGettingDark }: PlacedSceneMoment,
  { stool, sat }: FishingPose,
  turned: number,
  seconds: number,
): SceneShape[] {
  let landing = 0

  if (isGettingDark == false) {
    landing = shake({
      secondsSince: seconds - SUN_LANDS_AT,
      calming: 11,
      swingsPerSecond: 3,
    })
  }

  // Somebody sits on it, and later the sun lands in it.
  const squeezed = sat * 0.06 + landing * 0.16

  return drawRoundButton({
    place: stool,
    turned,
    isMirrored,
    wide: 1 + squeezed,
    high: 1 - squeezed,
  })
}

// The sun

function drawSun(
  { isGettingDark }: PlacedSceneMoment,
  { line, size, stool }: FishingPose,
  seconds: number,
): SceneShape[] {
  const isCaught = seconds > FISHING_THE_SUN.bite && seconds < SUN_LANDS_AT

  if (isGettingDark || isCaught == false) {
    return []
  }

  const flown = readShare(seconds, SUN_FLIES_AT, SUN_LANDS_AT)
  const onHook = {
    x: line.hook.x - 4 * size,
    y: line.hook.y + (9 + SUN_RADIUS) * size,
  }
  const jump = 90 * size * flown * (1 - flown)
  const way = mixPoints(onHook, stool, flown)
  const wobble = shake({
    secondsSince: seconds - FISHING_THE_SUN.bite,
    calming: 0.6,
    swingsPerSecond: 3,
  })
  const place = writePoint({ x: way.x, y: way.y - jump })
  const scale = round(size * mix(1, 0.36, flown))
  const turn = round(wobble * 16 + flown * 180)
  const transform = `translate(${place}) rotate(${turn}) scale(${scale})`

  return [
    { path: SUN_RAYS, transform, stroke: SUN_COLOR, strokeWidth: 3 },
    {
      path: drawOval({ x: 0, y: 0 }, SUN_RADIUS, SUN_RADIUS),
      transform,
      fill: SUN_COLOR,
      stroke: SUN_LINE,
      strokeWidth: 1.5,
    },
  ]
}

const SUN_RAYS = [...Array(10).keys()]
  .map(function drawRay(ray) {
    const start = placeOnCircle({ x: 0, y: 0, radius: 18.5 }, ray / 10)
    const end = placeOnCircle({ x: 0, y: 0, radius: 23 }, ray / 10)

    return `M${writePoint(start)}L${writePoint(end)}`
  })
  .join('')

// Drops

// At every slip some drops fall off the cloth.
function drawDrops(
  { isGettingDark }: PlacedSceneMoment,
  { line, size }: FishingPose,
  seconds: number,
): SceneShape[] {
  if (isGettingDark == false) {
    return []
  }

  return SLIPS.flatMap(function dropAtSlip(slipSecond) {
    const secondsSince = seconds - slipSecond

    if (secondsSince <= 0 || secondsSince > DROP_SECONDS) {
      return []
    }

    return DROPS.map(function drawDrop({ across, speed, radius }) {
      const y =
        line.hook.y + (-speed * secondsSince + 620 * secondsSince ** 2) * size
      const x = line.hook.x + across * (0.16 + secondsSince) * size
      const left = 1 - secondsSince / DROP_SECONDS

      return {
        path: drawOval({ x, y }, radius * left * size, radius * left * size),
        fill: 'ink',
      } as const
    })
  })
}

const SLIPS = [1.08, 1.4, 1.72]
const DROP_SECONDS = 0.42

const DROPS = [
  { across: -90, speed: 190, radius: 2.6 },
  { across: -40, speed: 240, radius: 1.8 },
  { across: 46, speed: 220, radius: 2.2 },
  { across: 100, speed: 170, radius: 1.6 },
]
