import { keepBetween } from '../device/keep-between'
import { findDrawingSize } from './figure-parts'
import type { KidStance } from './kid-stance'
import { drawNinja, type Ninja } from './ninja-figure'
import {
  type Cloud,
  drawLog,
  drawPuff,
  drawSmokeRim,
  drawThrowingStar,
} from './ninja-props'
import {
  drawLine,
  mix,
  mixPoints,
  readShare,
  readTrack,
  shake,
  slowDown,
  smoothen,
} from './scene-motion'
import { type Point, placeOnCircle } from './spread-outlines'
import {
  layPages,
  type PageCut,
  type PagePiece,
  type SceneScreen,
  type SceneShape,
} from './theme-scene/theme-scene'

interface Throw {
  // Where the star sticks, as a share of the screen.
  across: number
  down: number
  leavesHand: number
  hits: number
}

export const NIGHT_SECONDS = 2.2

const JUMPS_OUT_AT = 0.09
const RUN = { start: 0.27, end: 0.82 }
const VANISHES_AT = 0.98
const LOG_FALLS_AT = 1.24
const LOG_IS_GONE_AT = 1.72
export const SMOKE_SPREADS = { start: 1.02, end: 1.86 }

const THROWS: readonly Throw[] = [
  { across: 0.76, down: 0.4, leavesHand: 0.38, hits: 0.46 },
  { across: 0.46, down: 0.66, leavesHand: 0.52, hits: 0.61 },
  { across: 0.2, down: 0.42, leavesHand: 0.66, hits: 0.74 },
]

const STEPS_PER_SECOND = 5.2
const OUTLINE_POINTS = 40

const CROUCHING: KidStance = {
  lean: 0,
  headTilt: 0,
  torsoShare: 0.86,
  leftHand: { x: -9, y: -2 },
  rightHand: { x: 9, y: -2 },
  leftFoot: { x: -8, y: 12 },
  rightFoot: { x: 8, y: 12 },
}

// He runs along the edge of the screen that is nearer to the button. On the upper
// one he hangs with his head down.
function findEdge({ button, height }: SceneScreen) {
  if (button.y <= height / 2) {
    return { y: 0, rolled: 180, into: 1 }
  }

  return { y: height, rolled: 0, into: -1 }
}

function findNinjaScale({ width, height }: SceneScreen): number {
  return keepBetween(Math.min(width, height) / 150, 2, 4.4)
}

export function placeRunningNinja(
  seconds: number,
  screen: SceneScreen,
): Ninja | null {
  if (seconds <= JUMPS_OUT_AT || seconds >= VANISHES_AT) {
    return null
  }

  const edge = findEdge(screen)
  const scale = findNinjaScale(screen)
  const out = smoothen(readShare(seconds, JUMPS_OUT_AT, RUN.start))
  const run = readTrack(
    [
      [RUN.start - 0.06, 0],
      [RUN.end, 1, 'smooth'],
    ],
    seconds,
  )
  let runsTo = -1

  // With the head down, left and right change places.
  if (edge.rolled == 180) {
    runsTo = 1
  }

  const stance = poseRunner(seconds, runsTo)
  const lowestFoot = Math.max(stance.leftFoot.y, stance.rightFoot.y) + 1
  const onEdge = {
    x: mix(screen.button.x, findRunEnd(screen), run),
    y: edge.y + edge.into * lowestFoot * scale,
  }

  // When he stops, his scarf flies on for a moment.
  const scarfBehind = readTrack(
    [
      [RUN.end - 0.04, 27],
      [RUN.end + 0.08, -20, 'slow-down'],
      [VANISHES_AT, -4],
    ],
    seconds,
  )

  return {
    pelvis: mixPoints(screen.button, onEdge, out),
    scale: mix(0.42, scale, out),
    rolled: mix(0, edge.rolled, out),
    stance,
    glance: runsTo * out,
    wind: { x: -runsTo * scarfBehind, y: -4 },
    wavePhase: seconds * 26,
  }
}

function findRunEnd({ width }: SceneScreen): number {
  return Math.max(width * 0.11, 46)
}

// Both feet go around, half a round apart. He leans towards where he runs: -1 is
// to the left, 1 to the right.
function poseRunner(seconds: number, runsTo: number): KidStance {
  const running =
    readShare(seconds, RUN.start - 0.08, RUN.start) *
    (1 - readShare(seconds, RUN.end - 0.08, RUN.end))
  const step = seconds * STEPS_PER_SECOND * Math.PI * 2
  const reach = Math.sin(step) * 16 * running
  const throwing = readThrowingShare(seconds)

  // He skids to a stop on his heels, leans back, and throws one arm up.
  const stopped = slowDown(readShare(seconds, RUN.end - 0.03, RUN.end + 0.06))

  return {
    ...CROUCHING,
    lean: -runsTo * 0.8 * running + runsTo * 0.4 * stopped,
    headTilt: runsTo * 0.5 * running - runsTo * 0.2 * stopped,
    torsoShare: mix(0.86, 1.04, running),
    leftHand: mixPoints(
      { x: mix(-9, -runsTo * 17, running), y: mix(-2, -13, running) },
      { x: -runsTo * 13, y: -10 },
      stopped,
    ),
    rightHand: mixPoints(
      { x: mix(9, -runsTo * 14, running), y: mix(-2, -18, running) },
      { x: runsTo * (24 - 16 * stopped), y: -20 - 20 * stopped },
      Math.max(throwing, stopped),
    ),
    leftFoot: {
      x: mix(-8, reach, running) + runsTo * 9 * stopped,
      y: mix(12, 16.5 - Math.max(Math.cos(step), 0) * 9, running),
    },
    rightFoot: {
      x: mix(8, -reach, running) + runsTo * 9 * stopped,
      y: mix(12, 16.5 - Math.max(-Math.cos(step), 0) * 9, running),
    },
  }
}

function readThrowingShare(seconds: number): number {
  const shares = THROWS.map(function readThrow({ leavesHand }) {
    return 1 - readShare(Math.abs(seconds - leavesHand), 0, 0.07)
  })

  return Math.max(...shares)
}

function findStarPlaces({ width, height }: SceneScreen): Point[] {
  return THROWS.map(function findPlace({ across, down }) {
    return { x: across * width, y: down * height }
  })
}

function drawStars(seconds: number, screen: SceneScreen): SceneShape[] {
  const places = findStarPlaces(screen)
  const size = findDrawingSize(screen) * 1.35

  return THROWS.flatMap(function drawStar({ leavesHand, hits }, order) {
    const place = places[order]
    const thrower = placeRunningNinja(leavesHand, screen)

    if (place == null || thrower == null || seconds < leavesHand) {
      return []
    }

    const flown = readShare(seconds, leavesHand, hits)
    const hasBurst = seconds > SMOKE_SPREADS.start + order * 0.03 + 0.05

    if (hasBurst) {
      return []
    }

    const wobble = shake({
      secondsSince: seconds - hits,
      calming: 12,
      swingsPerSecond: 9,
    })
    const star = drawThrowingStar({
      ...mixPoints(thrower.pelvis, place, flown),
      scale: size,
      angle: flown * 560 + wobble * 16,
    })

    return [...drawHit(place, seconds - hits, size), ...star]
  })
}

// Four short lines around a star that has just hit the page.
function drawHit(
  place: Point,
  secondsSince: number,
  size: number,
): SceneShape[] {
  const share = readShare(secondsSince, 0, 0.13)

  if (share == 0 || share == 1) {
    return []
  }

  const rays = [0.04, 0.2, 0.36, 0.54, 0.7, 0.87].map(function drawRay(turn) {
    const start = 12 + 9 * slowDown(share)
    const from = placeOnCircle({ ...place, radius: start * size }, turn)
    const to = placeOnCircle(
      { ...place, radius: (start + 7 * (1 - share)) * size },
      turn,
    )

    return drawLine([from, to])
  })

  return [{ path: rays.join(''), stroke: 'ink', strokeWidth: 1.5 * size }]
}

function drawSpeedLines(seconds: number, screen: SceneScreen): SceneShape[] {
  const ninja = placeRunningNinja(seconds, screen)
  const strength =
    readShare(seconds, RUN.start, RUN.start + 0.1) *
    (1 - readShare(seconds, RUN.end - 0.16, RUN.end - 0.04))

  if (ninja == null || strength == 0) {
    return []
  }

  const { pelvis, scale } = ninja
  const lines = [-13, 1, 12].map(function drawSpeedLine(down, order) {
    const start = pelvis.x + (22 + order * 5) * scale
    const end = start + (26 + order * 9) * scale * strength
    const y = pelvis.y + down * scale

    return drawLine([
      { x: start, y },
      { x: end, y },
    ])
  })

  return [
    {
      path: lines.join(''),
      stroke: 'ink',
      strokeWidth: 1.5,
      opacity: 0.5 * strength,
    },
  ]
}

// Where he was, there's only a log.
function drawSwappedLog(seconds: number, screen: SceneScreen): SceneShape[] {
  if (seconds < VANISHES_AT || seconds >= LOG_IS_GONE_AT) {
    return []
  }

  const edge = findEdge(screen)
  const scale = findNinjaScale(screen)
  const falling = readShare(seconds, LOG_FALLS_AT, LOG_IS_GONE_AT)
  const start = edge.y + edge.into * 19 * scale
  const hop = 8 * scale * Math.sin(Math.min(falling * 3, 1) * Math.PI)

  return drawLog({
    x: findRunEnd(screen) + falling * 26 * scale,
    y: start - hop + falling ** 2 * (screen.height * 1.05 - start + 60 * scale),
    scale: scale * 0.95,
    angle: falling * 210 - 6,
  })
}

// The first smoke of a star is thick, so nobody sees the hole begin.
function drawBursts(seconds: number, screen: SceneScreen): SceneShape[] {
  const size = 52 * findDrawingSize(screen)

  return findStarPlaces(screen).flatMap(function drawBurst(place, order) {
    const start = SMOKE_SPREADS.start + order * 0.03
    const share = readShare(seconds, start, start + 0.36)

    return drawPuff(place, size, share)
  })
}

// Every star lets out a cloud, and the new page is already behind the smoke.
export function growClouds(seconds: number, screen: SceneScreen): Cloud[] {
  const largest = findRadiusThatCovers(screen)

  return findStarPlaces(screen).map(function growCloud(place, order) {
    const start = SMOKE_SPREADS.start + order * 0.03
    const share = readShare(seconds, start, SMOKE_SPREADS.end)

    return { ...place, radius: largest * (0.3 * share + 0.7 * share ** 2.2) }
  })
}

// Until even the furthest corner lies in a cloud, and the smoke has passed it.
function findRadiusThatCovers(screen: SceneScreen): number {
  const { width, height } = screen
  const places = findStarPlaces(screen)
  const corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: 0, y: height },
    { x: width, y: height },
    { x: width / 2, y: 0 },
  ]

  const distances = corners.map(function measureToNearestStar(corner) {
    const toStars = places.map(function measure(place) {
      return Math.hypot(place.x - corner.x, place.y - corner.y)
    })

    return Math.min(...toStars)
  })

  return Math.max(...distances) * 1.32
}

export function layNightPage(
  seconds: number,
  screen: SceneScreen,
): PagePiece[] {
  if (seconds <= SMOKE_SPREADS.start) {
    return layPages('old', { kind: 'whole' })
  }

  if (seconds >= SMOKE_SPREADS.end) {
    return layPages('new', { kind: 'whole' })
  }

  return layPages('new', cutOutClouds(growClouds(seconds, screen)))
}

// One outline that goes around every cloud and back the same way, so the narrow
// bridges between them stay closed.
function cutOutClouds(clouds: Cloud[]): PageCut {
  const loops = clouds.map(function goAround(cloud) {
    return [...Array(OUTLINE_POINTS + 1).keys()].map(function place(order) {
      return placeOnCircle(cloud, order / OUTLINE_POINTS)
    })
  })
  const wayBack = clouds
    .slice(0, -1)
    .reverse()
    .map(function findStart(cloud) {
      return placeOnCircle(cloud, 0)
    })
  const [, middleCloud = { x: 0, y: 0, radius: 0 }] = clouds

  return {
    kind: 'cut',
    outline: [...loops.flat(), ...wayBack],
    phoneCut: {
      kind: 'oval',
      middle: { x: middleCloud.x, y: middleCloud.y },
      radiusAlong: middleCloud.radius,
      radiusAcross: middleCloud.radius,
      turn: 0,
    },
  }
}

export function drawNightTrick(
  seconds: number,
  screen: SceneScreen,
): SceneShape[] {
  const ninja = placeRunningNinja(seconds, screen)
  const { start, end } = SMOKE_SPREADS
  const shapes = [
    ...drawStars(seconds, screen),
    ...drawSpeedLines(seconds, screen),
  ]

  if (seconds > start && seconds < end) {
    const thinning = 1 - readShare(seconds, end - 0.14, end)

    shapes.push(...drawSmokeRim(growClouds(seconds, screen), thinning))
  }

  shapes.push(...drawBursts(seconds, screen))

  shapes.push(...drawSwappedLog(seconds, screen))

  if (ninja != null) {
    shapes.push(...drawNinja(ninja))
  }

  const edge = findEdge(screen)
  const scale = findNinjaScale(screen)
  const puffMiddle = {
    x: findRunEnd(screen),
    y: edge.y + edge.into * 24 * scale,
  }
  const puffShare = readShare(seconds, VANISHES_AT - 0.06, VANISHES_AT + 0.4)

  return [...shapes, ...drawPuff(puffMiddle, 30 * scale, puffShare)]
}

// When the smoke has reached the button, it lies on the new page.
export function isButtonInNight(seconds: number, screen: SceneScreen): boolean {
  const { button } = screen

  if (seconds >= SMOKE_SPREADS.end) {
    return true
  }

  return growClouds(seconds, screen).some(function isInCloud(cloud) {
    const distance = Math.hypot(cloud.x - button.x, cloud.y - button.y)

    return distance < cloud.radius
  })
}
