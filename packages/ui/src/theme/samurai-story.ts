import { keepBetween } from '../device/keep-between'
import { type KidStance, readStance, type StanceStory } from './kid-stance'
import { type Samurai, SHEATH_ANGLE } from './samurai-figure'
import {
  mix,
  mixPoints,
  readShare,
  readTrack,
  slowDown,
  smoothen,
  type Track,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

export interface SamuraiStory {
  end: number
  // He leaves the button, and is back behind it.
  leap: { start: number; end: number }
  home: { start: number; end: number }
  // One for each cut, from the first moment of the strike to its last one.
  strikes: readonly { start: number; end: number }[]
  comesApartAt: number
  // The sword is back in its sheath.
  click: number
  stances: StanceStory
  swordAngle: Track
  drawnOut: Track
  freedom: Track
  windX: Track
  windY: Track
  // The wave in the headband. It nearly stops while everything holds its breath.
  wavePhase: Track
}

const SCALE_BEHIND_BUTTON = 0.42

const TUCKED: KidStance = {
  lean: -0.2,
  headTilt: -0.1,
  torsoShare: 0.9,
  leftHand: { x: -7, y: 1 },
  rightHand: { x: 2, y: -4 },
  leftFoot: { x: -8, y: 9 },
  rightFoot: { x: 6, y: 10 },
}

const LANDED: KidStance = {
  ...TUCKED,
  lean: -0.35,
  headTilt: 0.3,
  torsoShare: 0.76,
  leftFoot: { x: -14, y: 7 },
  rightFoot: { x: 11, y: 7 },
}

// Low and forward, one hand on the sheath and one on the sword.
const HELD_BREATH: KidStance = {
  ...LANDED,
  lean: -0.62,
  headTilt: 0.5,
  torsoShare: 0.96,
  leftHand: { x: -7, y: -2 },
  leftFoot: { x: -17, y: 10.5 },
  rightFoot: { x: 11, y: 10.5 },
}

// A long step into the cut, with the free arm thrown back.
const CUT_TO_THE_RIGHT: KidStance = {
  ...HELD_BREATH,
  lean: -0.5,
  headTilt: 0.35,
  torsoShare: 1.08,
  leftHand: { x: -17, y: -16 },
  rightHand: { x: 30, y: -23 },
  leftFoot: { x: -19, y: 9.5 },
  rightFoot: { x: 14, y: 9.5 },
}

const CUT_DOWN: KidStance = {
  ...CUT_TO_THE_RIGHT,
  lean: -0.85,
  headTilt: 0.7,
  torsoShare: 0.95,
  leftHand: { x: -13, y: -20 },
  rightHand: { x: 29, y: -2 },
}

// The last cut goes up, and carries him along until he stands still.
const SWORD_BEHIND_HEAD: KidStance = {
  ...CUT_TO_THE_RIGHT,
  lean: 0.12,
  headTilt: -0.1,
  leftHand: { x: 14, y: -13 },
  rightHand: { x: 9, y: -41 },
  leftFoot: { x: -13, y: 12.5 },
  rightFoot: { x: 13, y: 12.5 },
}

const BACK_TO_SHEATH: KidStance = {
  ...HELD_BREATH,
  lean: -0.12,
  headTilt: 0.1,
  torsoShare: 1,
  rightHand: { x: 20, y: -15 },
  leftFoot: { x: -10, y: 15.5 },
  rightFoot: { x: 9, y: 15.5 },
}

const PROUD: KidStance = {
  ...BACK_TO_SHEATH,
  lean: 0.08,
  headTilt: -0.1,
  torsoShare: 1.08,
  leftFoot: { x: -8, y: 16.5 },
  rightFoot: { x: 7, y: 16.5 },
}

const SWORD_ABOVE_HEAD: KidStance = {
  ...HELD_BREATH,
  lean: 0.14,
  headTilt: -0.12,
  torsoShare: 1.08,
  leftHand: { x: -7, y: -40 },
  rightHand: { x: -3, y: -42 },
  leftFoot: { x: -9, y: 16 },
  rightFoot: { x: 9, y: 16 },
}

const CUT_STRAIGHT_DOWN: KidStance = {
  ...SWORD_ABOVE_HEAD,
  lean: -0.75,
  headTilt: 0.6,
  torsoShare: 0.9,
  leftHand: { x: 16, y: 0 },
  rightHand: { x: 20, y: -1 },
  leftFoot: { x: -19, y: 9 },
  rightFoot: { x: 13, y: 9 },
}

const BOW: KidStance = {
  ...PROUD,
  lean: -1.15,
  headTilt: 0.95,
  torsoShare: 1,
  leftFoot: { x: -4, y: 17 },
  rightFoot: { x: 4, y: 17 },
}

// Three quick cuts, a long silence, and the last piece falls with the click.
export const STORY_TO_DARK: SamuraiStory = {
  end: 2.4,
  leap: { start: 0.08, end: 0.4 },
  home: { start: 2, end: 2.28 },
  strikes: [
    { start: 0.74, end: 0.81 },
    { start: 0.86, end: 0.93 },
    { start: 0.96, end: 1.03 },
  ],
  comesApartAt: 1.3,
  click: 1.84,
  stances: [
    { second: 0.08, stance: TUCKED },
    { second: 0.36, stance: TUCKED },
    { second: 0.43, stance: LANDED, pace: 'slow-down' },
    { second: 0.6, stance: HELD_BREATH },
    { second: 0.73, stance: HELD_BREATH },
    { second: 0.81, stance: CUT_TO_THE_RIGHT, pace: 'slow-down' },
    { second: 0.86, stance: CUT_TO_THE_RIGHT },
    { second: 0.93, stance: CUT_DOWN, pace: 'slow-down' },
    { second: 0.96, stance: CUT_DOWN },
    { second: 1.04, stance: SWORD_BEHIND_HEAD, pace: 'slow-down' },
    { second: 1.3, stance: SWORD_BEHIND_HEAD },
    { second: 1.52, stance: BACK_TO_SHEATH },
    { second: 1.84, stance: BACK_TO_SHEATH },
    { second: 1.94, stance: PROUD, pace: 'overshoot' },
    { second: 2, stance: LANDED },
    { second: 2.1, stance: TUCKED },
  ],
  swordAngle: [
    [0.73, SHEATH_ANGLE],
    [0.81, -28, 'slow-down'],
    [0.86, -72],
    [0.93, 34, 'slow-down'],
    [0.96, 30],
    [1.04, -150, 'slow-down'],
    [1.3, -154],
    [1.52, SHEATH_ANGLE - 360],
  ],
  drawnOut: [
    [0.7, 0],
    [0.76, 1, 'speed-up'],
    [1.52, 1],
    [1.76, 0.16, 'slow-down'],
    [1.81, 0.16],
    [1.84, 0, 'speed-up'],
  ],
  freedom: [
    [0.73, 0],
    [0.79, 1],
    [1.3, 1],
    [1.52, 0],
  ],
  windX: [
    [0, 20],
    [0.4, 26],
    [0.6, 15],
    [0.73, 14],
    [0.82, -26],
    [0.93, -20],
    [1.04, 26],
    [1.3, 17],
    [1.84, 14],
    [2, 14],
    [2.1, -22],
  ],
  windY: [
    [0, -8],
    [0.4, -18],
    [0.6, 12],
    [0.73, 13],
    [0.82, -2],
    [1.04, -8],
    [1.3, 7],
    [1.8, 13],
    [1.88, 5],
    [2, 13],
    [2.1, 12],
  ],
  wavePhase: [
    [0, 0],
    [0.45, 7],
    [0.73, 8],
    [1.04, 13],
    [1.3, 13.6],
    [1.84, 16],
    [2.4, 24],
  ],
}

// One cut from the sky to the ground and one across. The click opens the night
// like four doors, and he bows to the morning.
export const STORY_TO_LIGHT: SamuraiStory = {
  end: 2.35,
  leap: { start: 0.08, end: 0.38 },
  home: { start: 1.96, end: 2.23 },
  strikes: [
    { start: 0.7, end: 0.77 },
    { start: 0.92, end: 1 },
  ],
  comesApartAt: 1.4,
  click: 1.4,
  stances: [
    { second: 0.08, stance: TUCKED },
    { second: 0.34, stance: TUCKED },
    { second: 0.41, stance: LANDED, pace: 'slow-down' },
    { second: 0.56, stance: SWORD_ABOVE_HEAD },
    { second: 0.69, stance: SWORD_ABOVE_HEAD },
    { second: 0.77, stance: CUT_STRAIGHT_DOWN, pace: 'slow-down' },
    { second: 0.9, stance: CUT_STRAIGHT_DOWN },
    { second: 1, stance: CUT_TO_THE_RIGHT, pace: 'slow-down' },
    { second: 1.08, stance: CUT_TO_THE_RIGHT },
    { second: 1.24, stance: BACK_TO_SHEATH },
    { second: 1.4, stance: BACK_TO_SHEATH },
    { second: 1.5, stance: PROUD, pace: 'overshoot' },
    { second: 1.58, stance: PROUD },
    { second: 1.72, stance: BOW },
    { second: 1.84, stance: BOW },
    { second: 1.96, stance: LANDED },
    { second: 2.06, stance: TUCKED },
  ],
  swordAngle: [
    [0.4, SHEATH_ANGLE - 360],
    [0.56, -90],
    [0.69, -96],
    [0.77, 14, 'slow-down'],
    [0.86, 18],
    [0.92, 150],
    [1, 2, 'slow-down'],
    [1.08, -4],
    [1.24, SHEATH_ANGLE - 360],
  ],
  drawnOut: [
    [0.34, 0],
    [0.44, 1],
    [1.24, 1],
    [1.35, 0.14, 'slow-down'],
    [1.37, 0.14],
    [1.4, 0, 'speed-up'],
  ],
  freedom: [
    [0.42, 0],
    [0.54, 1],
    [1.08, 1],
    [1.24, 0],
  ],
  windX: [
    [0, 20],
    [0.38, 26],
    [0.56, 14],
    [0.69, 13],
    [0.78, 18],
    [0.9, 16],
    [1, -26],
    [1.1, -22],
    [1.24, 20],
    [1.4, 16],
    [1.6, 28],
    [1.96, 20],
    [2.06, -22],
  ],
  windY: [
    [0, -8],
    [0.38, -18],
    [0.56, 10],
    [0.69, 12],
    [0.78, -24],
    [0.9, 4],
    [1, 0],
    [1.24, 6],
    [1.4, 12],
    [1.6, -6],
    [1.96, 4],
    [2.06, 12],
  ],
  wavePhase: [
    [0, 0],
    [0.41, 6],
    [0.69, 7],
    [1, 12],
    [1.3, 13],
    [1.5, 16],
    [2.35, 27],
  ],
}

export function pickSamuraiStory(isGettingDark: boolean): SamuraiStory {
  if (isGettingDark) {
    return STORY_TO_DARK
  }

  return STORY_TO_LIGHT
}

// He stands a little to the left of the middle, and is as tall as the screen
// allows.
export function findStage({ width, height }: SceneScreen) {
  return {
    x: Math.round(width * 0.42),
    ground: height * 0.64,
    scale: keepBetween(Math.min(width, height) / 125, 2.3, 6),
  }
}

// Null while he is hidden behind the button.
export function placeSamurai(
  seconds: number,
  story: SamuraiStory,
  screen: SceneScreen,
): Samurai | null {
  const { leap, home } = story

  if (seconds <= leap.start || seconds >= home.end) {
    return null
  }

  const stage = findStage(screen)
  const stance = readStance(story.stances, seconds)
  const lowestFoot = Math.max(stance.leftFoot.y, stance.rightFoot.y)
  const standing = { x: stage.x, y: stage.ground - lowestFoot * stage.scale }
  const gone = readDistanceFromButton(seconds, story)

  return {
    pelvis: leapBetween(screen.button, standing, gone),
    scale: mix(SCALE_BEHIND_BUTTON, stage.scale, gone),
    stance,
    sword: {
      angle: readTrack(story.swordAngle, seconds),
      drawnOut: readTrack(story.drawnOut, seconds),
      freedom: readTrack(story.freedom, seconds),
    },
    wind: {
      x: readTrack(story.windX, seconds),
      y: readTrack(story.windY, seconds),
    },
    wavePhase: readTrack(story.wavePhase, seconds),
  }
}

function readDistanceFromButton(
  seconds: number,
  { leap, home }: SamuraiStory,
): number {
  if (seconds < home.start) {
    return slowDown(readShare(seconds, leap.start, leap.end)) ** 1.5
  }

  return 1 - smoothen(readShare(seconds, home.start, home.end)) ** 1.2
}

function leapBetween(button: Point, standing: Point, gone: number): Point {
  const way = mixPoints(button, standing, gone)
  const distance = Math.hypot(standing.x - button.x, standing.y - button.y)
  const jump = distance * 0.42 * gone * (1 - gone)

  return { x: way.x, y: way.y - jump }
}
