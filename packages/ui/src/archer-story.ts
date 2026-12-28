import { type Archer, findBow, moveForward, poseArcher } from './archer-figure'
import {
  ARROW_LENGTH,
  type ArrowPlace,
  type Curve,
  findDirection,
} from './arrow-light'
import { type KidStance, readStance, type StanceStory } from './kid-stance'
import {
  clamp,
  followCurve,
  mix,
  readShare,
  readTrack,
  shake,
  smoothen,
  type Track,
} from './scene-motion'
import type { SceneScreen } from './theme-scene'

export interface ArcherStory {
  end: number
  // A ring of light opens on the ground, and a ray of light in it becomes him.
  arrival: { start: number; end: number }
  // He pulls an arrow out from behind his back.
  arrowTakenAt: number
  letsGoAt: number
  // The arrow is in the button, and the new theme spreads from there.
  hitsAt: number
  spreadEnd: number
  // He turns into light, and the light jumps into the button.
  turnsIntoLight: { start: number; end: number }
  home: { start: number; end: number }
  aiming: Track
  pulling: Track
  drawn: Track
  // How high he is above the ground, at scale 1.
  jump: Track
  // How often he has turned over in the air.
  somersaults: Track
  carriedAngle: Track
  stances: StanceStory
}

const LARGEST_SCALE = 8.4
const SMALLEST_SCALE = 1.9
const SCREEN_FOR_SCALE_ONE = 104

// How much higher than the target he aims, because the arrow flies in an arc.
const ARC = 0.2
const STEEPEST_AIM = 1.4
const LOWEST_AIM = -0.2
const SHOULDER_HEIGHT = 32

const IN_THE_LIGHT: KidStance = {
  lean: 0,
  headTilt: 0,
  torsoShare: 1.04,
  leftHand: { x: -13, y: -3 },
  rightHand: { x: 15, y: -8 },
  leftFoot: { x: -4, y: 19, toeAngle: 0 },
  rightFoot: { x: 5, y: 18, toeAngle: 0 },
  look: { x: 0, y: 0 },
  eyesOpen: 1,
  mouthOpen: 0,
  hairLift: 0,
}

const LANDED: KidStance = {
  ...IN_THE_LIGHT,
  lean: -0.2,
  headTilt: 0.1,
  torsoShare: 0.84,
  leftHand: { x: -17, y: -6 },
  rightHand: { x: 19, y: -7 },
  leftFoot: { x: -12, y: 9, toeAngle: 0 },
  rightFoot: { x: 11, y: 9, toeAngle: 0 },
}

const REACHING_BACK: KidStance = {
  ...LANDED,
  lean: -0.02,
  headTilt: 0.12,
  torsoShare: 1,
  leftHand: { x: -8, y: -26 },
  rightHand: { x: 21, y: -14 },
  leftFoot: { x: -11, y: 15.5, toeAngle: 0 },
  rightFoot: { x: 10, y: 15.5, toeAngle: 0 },
}

const AIMING: KidStance = {
  ...REACHING_BACK,
  lean: 0.02,
  headTilt: 0.14,
  leftHand: { x: -20, y: -8 },
  leftFoot: { x: -13, y: 15, toeAngle: 0 },
  rightFoot: { x: 12, y: 15, toeAngle: 0 },
}

// He sinks into the shot while he holds his breath.
const HOLDING: KidStance = {
  ...AIMING,
  lean: 0.08,
  torsoShare: 0.95,
  leftFoot: { x: -14, y: 13, toeAngle: 0 },
  rightFoot: { x: 13, y: 13, toeAngle: 0 },
}

const THROWN_BACK: KidStance = {
  ...AIMING,
  lean: 0.3,
  headTilt: -0.12,
  torsoShare: 1.03,
  leftHand: { x: -27, y: -14 },
  leftFoot: { x: -14, y: 13, toeAngle: 0 },
}

const WATCHING: KidStance = {
  ...AIMING,
  lean: -0.12,
  headTilt: 0.2,
  leftHand: { x: -15, y: -1 },
  rightHand: { x: 21, y: -9 },
}

const ABOUT_TO_JUMP: KidStance = {
  ...WATCHING,
  lean: -0.16,
  headTilt: 0.05,
  torsoShare: 0.82,
  leftHand: { x: -15, y: 2 },
  rightHand: { x: 18, y: -4 },
  leftFoot: { x: -11, y: 9, toeAngle: 0 },
  rightFoot: { x: 10, y: 9, toeAngle: 0 },
}

const FIST_UP: KidStance = {
  ...WATCHING,
  lean: 0.04,
  headTilt: -0.12,
  torsoShare: 1.08,
  leftHand: { x: -9, y: -43 },
  rightHand: { x: 19, y: -9 },
  leftFoot: { x: -8, y: 17, toeAngle: 0 },
  rightFoot: { x: 7, y: 14, toeAngle: 0 },
}

const STANDING_WITH_FIST: KidStance = {
  ...FIST_UP,
  lean: 0,
  headTilt: -0.06,
  torsoShare: 1,
  leftHand: { x: -11, y: -38 },
  rightHand: { x: 18, y: -6 },
  leftFoot: { x: -7, y: 18, toeAngle: 0 },
  rightFoot: { x: 7, y: 18, toeAngle: 0 },
}

const ROLLED_UP: KidStance = {
  ...LANDED,
  lean: -0.3,
  headTilt: 0.7,
  torsoShare: 0.72,
  leftHand: { x: -9, y: 4 },
  rightHand: { x: 13, y: 1 },
  leftFoot: { x: -5, y: 7, toeAngle: 0 },
  rightFoot: { x: 7, y: 6, toeAngle: 0 },
}

const AIMING_IN_THE_AIR: KidStance = {
  ...AIMING,
  lean: 0.1,
  torsoShare: 1.02,
  leftFoot: { x: -14, y: 15, toeAngle: 0 },
  rightFoot: { x: 9, y: 7, toeAngle: 0 },
}

const THROWN_BACK_IN_THE_AIR: KidStance = {
  ...THROWN_BACK,
  leftFoot: { x: -10, y: 14, toeAngle: 0 },
  rightFoot: { x: 14, y: 8, toeAngle: 0 },
}

// Low, with one leg far behind, one arm back and the bow far out.
const LANDED_IN_A_LUNGE: KidStance = {
  ...LANDED,
  lean: -0.6,
  headTilt: 0.2,
  torsoShare: 0.8,
  leftHand: { x: -17, y: -12 },
  rightHand: { x: 30, y: -10 },
  leftFoot: { x: -19, y: 8, toeAngle: 0 },
  rightFoot: { x: 11, y: 8, toeAngle: 0 },
}

const RESTING_IN_A_LUNGE: KidStance = {
  ...LANDED_IN_A_LUNGE,
  lean: -0.4,
  headTilt: 0.02,
  torsoShare: 0.94,
  leftHand: { x: -18, y: -20 },
  rightHand: { x: 29, y: -16 },
}

const SALUTING: KidStance = {
  ...STANDING_WITH_FIST,
  headTilt: 0.12,
  leftHand: { x: -6, y: -26 },
  rightHand: { x: 17, y: -5 },
}

const STRAIGHTENED_UP: KidStance = {
  ...SALUTING,
  lean: 0.08,
  headTilt: -0.04,
  torsoShare: 1.05,
  leftHand: { x: -14, y: -2 },
}

// A long breath, a hit, and his fist goes up.
export const ARCHER_TO_DARK: ArcherStory = {
  end: 2.4,
  arrival: { start: 0.02, end: 0.24 },
  arrowTakenAt: 0.42,
  letsGoAt: 0.98,
  hitsAt: 1.24,
  spreadEnd: 1.8,
  turnsIntoLight: { start: 1.8, end: 1.98 },
  home: { start: 1.92, end: 2.2 },
  aiming: [
    [0.36, 0],
    [0.54, 1],
    [1.24, 1],
    [1.38, 0],
  ],
  pulling: [
    [0.42, 0],
    [0.52, 1],
    [0.98, 1],
    [1.03, 0, 'slow-down'],
  ],
  drawn: [
    [0.42, 0],
    [0.52, 0.12],
    [0.8, 1, 'slow-down'],
    [0.98, 1.04, 'even'],
  ],
  jump: [
    [0.16, 7],
    [0.28, 0, 'speed-up'],
    [1.42, 0],
    [1.54, 10, 'slow-down'],
    [1.67, 0, 'speed-up'],
  ],
  somersaults: [[0, 0]],
  carriedAngle: [[0, 0.25]],
  stances: [
    { second: 0.02, stance: IN_THE_LIGHT },
    { second: 0.26, stance: IN_THE_LIGHT },
    { second: 0.32, stance: LANDED, pace: 'slow-down' },
    { second: 0.42, stance: REACHING_BACK },
    { second: 0.56, stance: AIMING },
    { second: 0.8, stance: HOLDING },
    { second: 0.98, stance: HOLDING },
    { second: 1.06, stance: THROWN_BACK, pace: 'slow-down' },
    { second: 1.24, stance: WATCHING },
    { second: 1.32, stance: WATCHING },
    { second: 1.41, stance: ABOUT_TO_JUMP },
    { second: 1.52, stance: FIST_UP, pace: 'slow-down' },
    { second: 1.65, stance: FIST_UP },
    { second: 1.71, stance: { ...STANDING_WITH_FIST, torsoShare: 0.88 } },
    { second: 1.8, stance: STANDING_WITH_FIST },
  ],
}

// He turns over in the air, shoots before he falls, and lands with the hit.
export const ARCHER_TO_LIGHT: ArcherStory = {
  end: 2.4,
  arrival: { start: 0.02, end: 0.24 },
  arrowTakenAt: 0.62,
  letsGoAt: 0.94,
  hitsAt: 1.18,
  spreadEnd: 1.74,
  turnsIntoLight: { start: 1.82, end: 2 },
  home: { start: 1.94, end: 2.22 },
  aiming: [
    [0.58, 0],
    [0.7, 1],
    [1.02, 1],
    [1.16, 0],
  ],
  pulling: [
    [0.6, 0],
    [0.68, 1],
    [0.94, 1],
    [0.99, 0, 'slow-down'],
  ],
  drawn: [
    [0.6, 0],
    [0.68, 0.12],
    [0.84, 1, 'slow-down'],
    [0.94, 1.04, 'even'],
  ],
  jump: [
    [0.16, 7],
    [0.28, 0, 'speed-up'],
    [0.38, 0],
    [0.72, 25, 'slow-down'],
    [0.94, 24],
    [1.16, 0, 'speed-up'],
  ],
  somersaults: [
    [0.4, 0],
    [0.64, 1, 'even'],
  ],
  carriedAngle: [
    [1.02, 0.25],
    [1.16, 0.5],
    [1.46, 0.5],
    [1.72, 0.25 + Math.PI * 2, 'slow-down'],
  ],
  stances: [
    { second: 0.02, stance: IN_THE_LIGHT },
    { second: 0.26, stance: IN_THE_LIGHT },
    { second: 0.35, stance: ABOUT_TO_JUMP, pace: 'slow-down' },
    { second: 0.41, stance: IN_THE_LIGHT, pace: 'speed-up' },
    { second: 0.48, stance: ROLLED_UP },
    { second: 0.57, stance: ROLLED_UP },
    { second: 0.68, stance: AIMING_IN_THE_AIR },
    { second: 0.94, stance: AIMING_IN_THE_AIR },
    { second: 1.01, stance: THROWN_BACK_IN_THE_AIR, pace: 'slow-down' },
    { second: 1.12, stance: IN_THE_LIGHT },
    { second: 1.19, stance: LANDED_IN_A_LUNGE, pace: 'slow-down' },
    { second: 1.32, stance: RESTING_IN_A_LUNGE },
    { second: 1.46, stance: RESTING_IN_A_LUNGE },
    { second: 1.6, stance: STRAIGHTENED_UP },
    { second: 1.72, stance: SALUTING },
    { second: 1.82, stance: SALUTING },
  ],
}

export function pickArcherStory(isGettingDark: boolean): ArcherStory {
  if (isGettingDark) {
    return ARCHER_TO_DARK
  }

  return ARCHER_TO_LIGHT
}

// He stands near us, in the lower corner that is farther from the button.
export function findStand({ width, height, button }: SceneScreen) {
  const scale = clamp(
    Math.min(width, height) / SCREEN_FOR_SCALE_ONE,
    SMALLEST_SCALE,
    LARGEST_SCALE,
  )
  const ground = height - 6 * scale

  // For a target high above him he bends back, and needs room behind him.
  const steepness = Math.atan2(ground - button.y, button.x)

  return { x: (28 + 7 * steepness) * scale, ground, scale }
}

// Null while he isn't there.
export function placeArcher(
  seconds: number,
  story: ArcherStory,
  screen: SceneScreen,
): Archer | null {
  const { arrival, turnsIntoLight } = story

  if (seconds <= arrival.start || seconds >= turnsIntoLight.end) {
    return null
  }

  const { x, ground, scale } = findStand(screen)
  const stance = readStance(story.stances, seconds)
  const lowestFoot = Math.max(stance.leftFoot.y, stance.rightFoot.y)
  const jumped = readTrack(story.jump, seconds)

  return {
    pelvis: { x, y: ground - (lowestFoot + jumped) * scale },
    scale,
    stance,
    aim: findAim(story, screen),
    aiming: readTrack(story.aiming, seconds),
    pulling: readTrack(story.pulling, seconds),
    drawn: readDrawn(seconds, story),
    carriedAngle: readTrack(story.carriedAngle, seconds),
  }
}

function findAim({ jump, letsGoAt }: ArcherStory, screen: SceneScreen): number {
  const { x, ground, scale } = findStand(screen)
  const { button } = screen
  const jumped = readTrack(jump, letsGoAt)
  const shoulders = ground - (SHOULDER_HEIGHT + jumped) * scale
  const straight = Math.atan2(shoulders - button.y, button.x - x)

  return clamp(straight + ARC, LOWEST_AIM, STEEPEST_AIM)
}

// The string swings after the shot.
function readDrawn(seconds: number, { drawn, letsGoAt }: ArcherStory): number {
  if (seconds < letsGoAt) {
    return readTrack(drawn, seconds)
  }

  const swing = shake({
    secondsSince: seconds - letsGoAt,
    calming: 9,
    swingsPerSecond: 9,
  })

  return Math.exp((letsGoAt - seconds) * 90) - swing * 0.3
}

// The arrow in his hand and on his string. Null before and after.
export function placeArrowOnBow(
  seconds: number,
  { arrowTakenAt, letsGoAt }: ArcherStory,
  archer: Archer | null,
): ArrowPlace | null {
  if (archer == null || seconds < arrowTakenAt || seconds > letsGoAt) {
    return null
  }

  const kid = poseArcher(archer)
  const { grip } = findBow(kid, archer)
  const hand = kid.leftHand
  const direction = Math.atan2(grip.y - hand.y, grip.x - hand.x)

  // It comes out from behind his back.
  const pulledOut = readShare(seconds, arrowTakenAt, arrowTakenAt + 0.08)
  const scale = archer.scale * mix(0.1, 1, pulledOut)

  return {
    tip: moveForward(hand, -direction, ARROW_LENGTH * scale),
    direction,
    scale,
  }
}

// Leaves the bow where the arrow points, and always ends in the button.
export function findFlight(story: ArcherStory, screen: SceneScreen): Curve {
  const { button } = screen
  const archer = placeArcher(story.letsGoAt, story, screen)
  const arrow = placeArrowOnBow(story.letsGoAt, story, archer)

  if (arrow == null) {
    return { from: button, bend: button, to: button }
  }

  const { tip, direction } = arrow
  const distance = Math.hypot(button.x - tip.x, button.y - tip.y)
  const bend = moveForward(tip, -direction, distance / 2)

  return { from: tip, bend, to: button }
}

export function readFlight(
  seconds: number,
  { letsGoAt, hitsAt }: ArcherStory,
): number {
  return 1 - (1 - readShare(seconds, letsGoAt, hitsAt)) ** 1.25
}

// In the air it gets smaller, because the button is far behind him. In the
// button it trembles.
export function placeFlyingArrow(
  seconds: number,
  story: ArcherStory,
  { screen, curve }: { screen: SceneScreen; curve: Curve },
): ArrowPlace | null {
  const { letsGoAt, hitsAt, home } = story

  if (seconds <= letsGoAt || seconds >= home.end) {
    return null
  }

  const { scale } = findStand(screen)
  const flown = readFlight(seconds, story)
  const trembling = shake({
    secondsSince: seconds - hitsAt,
    calming: 5.5,
    swingsPerSecond: 11,
  })
  const goesIn = smoothen(readShare(seconds, home.end - 0.16, home.end - 0.02))
  const scaleInTarget = clamp(scale * 0.45, 1, 1.45) * (1 - goesIn)

  return {
    tip: followCurve(curve, flown),
    direction: findDirection(curve, flown) + trembling * 0.16,
    scale: mix(scale, scaleInTarget, flown),
  }
}
