import { type KidStance, readStance, type StanceStory } from './kid-stance'
import type { HatPlace, Magician } from './magician-figure'
import {
  clamp,
  mix,
  mixPoints,
  readShare,
  readTrack,
  shake,
  smoothen,
  type Track,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { TeaTower } from './tea-tower'
import type { SceneScreen } from './theme-scene'

export interface TableclothStory {
  end: number
  // The hat flies from the button to the stage, and home again.
  hatOut: { start: number; end: number }
  hatHome: { start: number; end: number }
  // He grows out of the floor below his hat, and sinks back into it.
  risen: Track
  // The page is pulled away, or comes out of the hat.
  cloth: { start: number; end: number }
  // The button takes the new theme.
  changesAt: number
  sway: { start: number; strength: number }
  cupGrown: Track
  smallCupGrown: Track
  candleGrown: Track
  flame: Track
  hatInHand: Track
  hatAngleInHand: number
  capeSwing: Track
  // The small cloth that is left in his hand.
  clothInHand: Track
  stances: StanceStory
}

const HAT_ON_BUTTON_SCALE = 0.92
const TOP_OF_HEAD = 36

const CALM: KidStance = {
  lean: 0,
  headTilt: 0.04,
  torsoShare: 1,
  leftHand: { x: -13, y: -3 },
  rightHand: { x: 13, y: -3 },
  leftFoot: { x: -4.6, y: 18, toeAngle: -1.45 },
  rightFoot: { x: 4.6, y: 18, toeAngle: 1.45 },
  look: { x: 0.3, y: 0 },
  eyesOpen: 1,
  mouthOpen: 0.3,
  hairLift: 0,
}

const PRESENTING: KidStance = {
  ...CALM,
  lean: 0.06,
  headTilt: 0.12,
  rightHand: { x: 22, y: -22 },
  look: { x: 0.9, y: -0.1 },
  mouthOpen: 0.7,
}

// Both hands in the cloth, knees bent, eyes on what stands on it.
const GRIPPING: KidStance = {
  ...CALM,
  lean: -0.2,
  headTilt: -0.04,
  torsoShare: 0.9,
  leftHand: { x: 9, y: -9 },
  rightHand: { x: 19, y: -14 },
  leftFoot: { x: -9, y: 15, toeAngle: -1.45 },
  rightFoot: { x: 9, y: 15, toeAngle: 1.45 },
  look: { x: 0.8, y: 0.2 },
  mouthOpen: 0,
}

const PULLED: KidStance = {
  ...GRIPPING,
  lean: 0.42,
  headTilt: 0.1,
  torsoShare: 1,
  leftHand: { x: -28, y: -10 },
  rightHand: { x: -17, y: -5 },
  leftFoot: { x: -13, y: 14, toeAngle: -1.45 },
  rightFoot: { x: 9, y: 16, toeAngle: 1.45 },
  look: { x: 0.9, y: 0 },
  eyesOpen: 1.12,
}

// He doesn't dare to move while the tower sways.
const NOT_BREATHING: KidStance = {
  ...PULLED,
  lean: 0.26,
  headTilt: 0.16,
  leftHand: { x: -21, y: -12 },
  rightHand: { x: 11, y: -18 },
  mouthOpen: 0.8,
}

const RELIEVED: KidStance = {
  ...PRESENTING,
  torsoShare: 1.05,
  leftHand: { x: -20, y: -18 },
  headTilt: -0.05,
  look: { x: 0, y: 0 },
  mouthOpen: 1,
}

const BOWING: KidStance = {
  ...CALM,
  lean: -0.1,
  headTilt: 0.42,
  torsoShare: 0.66,
  leftHand: { x: -23, y: -7 },
  rightHand: { x: 3, y: -4 },
  look: { x: 0.2, y: 1.2 },
  eyesOpen: 0,
}

const SHOWS_EMPTY_HAT: KidStance = {
  ...CALM,
  headTilt: -0.12,
  leftHand: { x: -13, y: -8 },
  rightHand: { x: 15, y: -22 },
  look: { x: -0.7, y: 0.6 },
}

const REACHES_INTO_HAT: KidStance = {
  ...SHOWS_EMPTY_HAT,
  lean: 0.1,
  torsoShare: 0.92,
  headTilt: -0.22,
  rightHand: { x: -10, y: -10 },
  look: { x: -0.7, y: 1 },
  mouthOpen: 0,
}

const THROWS_CLOTH_UP: KidStance = {
  ...SHOWS_EMPTY_HAT,
  lean: -0.12,
  torsoShare: 1.06,
  headTilt: 0.1,
  rightHand: { x: 25, y: -33 },
  look: { x: 0.4, y: -1 },
  mouthOpen: 1,
}

// One snap, and the light page is gone. Two cups and a candle still stand there,
// and when they stop swaying, the candle lights up.
export const TABLECLOTH_TO_DARK: TableclothStory = {
  end: 2.4,
  hatOut: { start: 0.05, end: 0.28 },
  hatHome: { start: 2.06, end: 2.32 },
  risen: [
    [0.26, 0],
    [0.44, 1, 'overshoot'],
    [1.94, 1],
    [2.08, 0, 'speed-up'],
  ],
  cloth: { start: 0.84, end: 1.08 },
  changesAt: 0.9,
  sway: { start: 0.9, strength: 0.3 },
  cupGrown: [
    [0.4, 0],
    [0.5, 1, 'overshoot'],
    [2.02, 1],
    [2.1, 0, 'speed-up'],
  ],
  smallCupGrown: [
    [0.47, 0],
    [0.57, 1, 'overshoot'],
    [1.98, 1],
    [2.06, 0, 'speed-up'],
  ],
  candleGrown: [
    [0.54, 0],
    [0.64, 1, 'overshoot'],
    [1.94, 1],
    [2.02, 0, 'speed-up'],
  ],
  flame: [
    [1.42, 0],
    [1.52, 1, 'overshoot'],
    [1.9, 1],
    [1.96, 0],
  ],
  hatInHand: [
    [1.58, 0],
    [1.68, 1],
    [1.84, 1],
    [1.93, 0],
  ],
  hatAngleInHand: -62,
  capeSwing: [
    [0.44, 0],
    [0.76, -3],
    [0.86, -3],
    [0.96, 10, 'slow-down'],
    [1.14, -5],
    [1.34, 1],
    [1.64, 0],
    [1.74, -4],
    [1.94, 0],
  ],
  clothInHand: [
    [0.98, 0],
    [1.06, 1, 'slow-down'],
    [1.5, 1],
    [1.6, 0, 'speed-up'],
  ],
  stances: [
    { second: 0.44, stance: CALM },
    { second: 0.54, stance: PRESENTING, pace: 'slow-down' },
    { second: 0.64, stance: PRESENTING },
    { second: 0.76, stance: GRIPPING },
    { second: 0.84, stance: GRIPPING },
    { second: 0.93, stance: PULLED, pace: 'slow-down' },
    { second: 1.06, stance: PULLED },
    { second: 1.18, stance: NOT_BREATHING },
    { second: 1.42, stance: NOT_BREATHING },
    { second: 1.52, stance: RELIEVED, pace: 'overshoot' },
    { second: 1.58, stance: RELIEVED },
    { second: 1.7, stance: BOWING },
    { second: 1.83, stance: BOWING },
    { second: 1.94, stance: CALM },
  ],
}

// The hat is empty. He reaches into it once more, and pulls out the whole day.
export const TABLECLOTH_TO_LIGHT: TableclothStory = {
  ...TABLECLOTH_TO_DARK,
  end: 2.35,
  hatHome: { start: 2.02, end: 2.27 },
  risen: [
    [0.26, 0],
    [0.44, 1, 'overshoot'],
    [1.9, 1],
    [2.04, 0, 'speed-up'],
  ],
  cloth: { start: 0.9, end: 1.42 },
  changesAt: 1.1,
  sway: { start: 1.06, strength: 0.13 },
  cupGrown: [
    [0.4, 0],
    [0.5, 1, 'overshoot'],
    [1.98, 1],
    [2.06, 0, 'speed-up'],
  ],
  smallCupGrown: [
    [0.45, 0],
    [0.55, 1, 'overshoot'],
    [1.94, 1],
    [2.02, 0, 'speed-up'],
  ],
  candleGrown: [
    [0.5, 0],
    [0.6, 1, 'overshoot'],
    [1.9, 1],
    [1.98, 0, 'speed-up'],
  ],
  flame: [
    [0.58, 0],
    [0.68, 1, 'overshoot'],
    [1.08, 1],
    [1.18, 0, 'speed-up'],
  ],
  hatInHand: [
    [0.48, 0],
    [0.6, 1],
    [1.8, 1],
    [1.9, 0],
  ],
  hatAngleInHand: -180,
  capeSwing: [
    [0.44, 0],
    [0.86, 2],
    [0.98, -8, 'slow-down'],
    [1.2, 5],
    [1.42, 0],
    [1.66, -3],
    [1.9, 0],
  ],
  clothInHand: [[0, 0]],
  stances: [
    { second: 0.44, stance: CALM },
    { second: 0.6, stance: SHOWS_EMPTY_HAT, pace: 'slow-down' },
    { second: 0.68, stance: SHOWS_EMPTY_HAT },
    { second: 0.8, stance: REACHES_INTO_HAT },
    { second: 0.87, stance: REACHES_INTO_HAT },
    { second: 0.98, stance: THROWS_CLOTH_UP, pace: 'slow-down' },
    { second: 1.36, stance: THROWS_CLOTH_UP },
    { second: 1.48, stance: RELIEVED },
    { second: 1.54, stance: RELIEVED },
    { second: 1.67, stance: BOWING },
    { second: 1.8, stance: BOWING },
    { second: 1.9, stance: CALM },
  ],
}

export function pickTableclothStory(isGettingDark: boolean): TableclothStory {
  if (isGettingDark) {
    return TABLECLOTH_TO_DARK
  }

  return TABLECLOTH_TO_LIGHT
}

// He stands at the left, and the tower at the right of him.
export function findTable({ width, height }: SceneScreen) {
  const scale = clamp(Math.min(width, height) / 148, 2, 5)
  const x = Math.round(width * 0.33)

  return {
    x,
    towerX: x + Math.min(width * 0.38, 62 * scale),
    ground: Math.round(height * 0.68),
    scale,
  }
}

// Null while only his hat is on the stage.
export function placeMagician(
  seconds: number,
  story: TableclothStory,
  screen: SceneScreen,
): Magician | null {
  const risen = readTrack(story.risen, seconds)

  if (risen <= 0) {
    return null
  }

  const { x, ground, scale } = findTable(screen)
  const stance = readStance(story.stances, seconds)
  const lowestFoot = Math.max(stance.leftFoot.y, stance.rightFoot.y)
  const standing = ground - lowestFoot * scale
  const below = ground + TOP_OF_HEAD * scale

  return {
    pelvis: { x, y: mix(below, standing, risen) },
    scale,
    stance,
    hatInHand: readTrack(story.hatInHand, seconds),
    hatAngleInHand: story.hatAngleInHand,
    capeSwing: readTrack(story.capeSwing, seconds),
  }
}

// The hat alone: on the button, in the air, or on the floor above his head.
export function placeFlyingHat(
  seconds: number,
  { hatOut, hatHome }: TableclothStory,
  screen: SceneScreen,
): HatPlace {
  const { x, ground, scale } = findTable(screen)
  const onButton = findHatOnButton(screen.button)
  const onFloor = { x, y: ground }
  const isGoingHome = seconds > hatHome.start

  let share = readShare(seconds, hatOut.start, hatOut.end)
  let turns = -360

  if (isGoingHome) {
    share = 1 - smoothen(readShare(seconds, hatHome.start, hatHome.end))
    turns = 360
  }

  const way = mixPoints(onButton, onFloor, share)
  const distance = Math.hypot(onFloor.x - onButton.x, onFloor.y - onButton.y)
  const jump = distance * 0.9 * share * (1 - share)

  return {
    x: way.x,
    y: way.y - jump,
    scale: mix(HAT_ON_BUTTON_SCALE, scale, share ** 1.2),
    angle: turns * share,
  }
}

export function findHatOnButton({ x, y }: Point): Point {
  return { x: x - 1, y: y - 15 }
}

export function placeTower(
  seconds: number,
  story: TableclothStory,
  screen: SceneScreen,
): TeaTower {
  const { towerX, ground, scale } = findTable(screen)
  const secondsSince = seconds - story.sway.start
  const swaying = shake({ secondsSince, calming: 4.4, swingsPerSecond: 2.6 })

  return {
    foot: { x: towerX, y: ground },
    scale: scale * 1.06,
    lean: story.sway.strength * swaying,
    grown: [
      readTrack(story.cupGrown, seconds),
      readTrack(story.smallCupGrown, seconds),
      readTrack(story.candleGrown, seconds),
    ],
    flame: Math.max(readTrack(story.flame, seconds), 0),
    seconds,
  }
}
