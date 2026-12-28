import type { DiscJockey } from './disc-jockey'
import { type KidStance, readStance, type StanceStory } from './kid-stance'
import { findDeck, type PageRecord, placeOnRecord } from './record-deck'
import {
  clamp,
  mix,
  mixPoints,
  readShare,
  readTrack,
  slowDown,
  smoothen,
  type Track,
} from './scene-motion'
import type { SceneScreen } from './theme-scene'

// While he holds the record, it moves with his hand.
interface Hold {
  from: number
  to: number
  // The hand is in the middle of its reach at this turn of the record.
  rotationInMiddle: number
}

export interface RecordStory {
  end: number
  leap: { start: number; end: number }
  home: { start: number; end: number }
  // The deck and the button take the new theme.
  changesAt: number
  roundness: Track
  rotation: Track
  halfTurns: Track
  flight: Track
  holds: readonly Hold[]
  needleLifted: Track
  needleSeen: Track
  listening: Track
  stances: StanceStory
}

const SCALE_BEHIND_BUTTON = 0.42
const HAND_ANGLE = 208
const HAND_DISTANCE = 0.71
const SECONDS_TO_GRAB = 0.09

const TUCKED: KidStance = {
  lean: -0.2,
  headTilt: -0.1,
  torsoShare: 0.9,
  leftHand: { x: -9, y: -8 },
  rightHand: { x: 9, y: -8 },
  leftFoot: { x: -7, y: 10, toeAngle: -1.2 },
  rightFoot: { x: 6, y: 11, toeAngle: 1.2 },
  look: { x: -0.5, y: 0.4 },
  eyesOpen: 1,
  mouthOpen: 0.6,
  hairLift: 0,
}

const READY: KidStance = {
  ...TUCKED,
  lean: -0.1,
  headTilt: 0.06,
  torsoShare: 0.94,
  leftHand: { x: -12, y: -14 },
  rightHand: { x: 13, y: -20 },
  leftFoot: { x: -7, y: 16, toeAngle: -1.5 },
  rightFoot: { x: 8, y: 16, toeAngle: 1.5 },
  look: { x: 0.8, y: -0.5 },
  mouthOpen: 0,
}

const FLUNG: KidStance = {
  ...READY,
  lean: 0.16,
  headTilt: -0.16,
  torsoShare: 1,
  rightHand: { x: 5, y: -2 },
  look: { x: 0.7, y: -0.8 },
  mouthOpen: 0.7,
}

// Down with the slap on the record, with his eyes closed: now only the music.
const SLAPPED: KidStance = {
  ...READY,
  lean: -0.14,
  headTilt: 0.2,
  torsoShare: 0.82,
  leftFoot: { x: -8, y: 14, toeAngle: -1.5 },
  rightFoot: { x: 9, y: 14, toeAngle: 1.5 },
  eyesOpen: 0,
}

const NOD_UP: KidStance = {
  ...SLAPPED,
  lean: -0.02,
  headTilt: -0.12,
  torsoShare: 0.98,
  leftFoot: { x: -8, y: 16.4, toeAngle: -1.5 },
  rightFoot: { x: 9, y: 16.4, toeAngle: 1.5 },
}

const PARTY: KidStance = {
  ...FLUNG,
  lean: -0.08,
  headTilt: 0.14,
  torsoShare: 1.04,
  leftHand: { x: -25, y: -26 },
  rightHand: { x: 24, y: -30 },
  leftFoot: { x: -9, y: 15, toeAngle: -1.4 },
  rightFoot: { x: 7, y: 17, toeAngle: 1.4 },
  look: { x: 0.2, y: -0.6 },
  mouthOpen: 1,
}

const LOOKING_UP: KidStance = {
  ...PARTY,
  headTilt: 0.02,
  look: { x: 0.4, y: -1.2 },
  mouthOpen: 0.5,
  hairLift: 0.6,
}

// He pushes the record. It turns half dark and half light, stops with a jerk,
// is scratched to and fro and plays on until all of it is dark.
export const RECORD_TO_DARK: RecordStory = {
  end: 2.4,
  leap: { start: 0.06, end: 0.36 },
  home: { start: 2, end: 2.26 },
  changesAt: 0.94,
  roundness: [
    [0.18, 0],
    [0.42, 1, 'heavy'],
    [1.9, 1],
    [2.16, 0, 'speed-up'],
  ],
  rotation: [
    [0.44, 0],
    [0.52, -10],
    [0.6, 14, 'speed-up'],
    [0.9, 176, 'even'],
    [0.94, 186, 'slow-down'],
    [1.02, 176],
    [1.08, 176],
    [1.18, 189],
    [1.26, 170],
    [1.35, 189],
    [1.43, 170],
    [1.5, 170],
    [1.58, 187, 'speed-up'],
    [1.9, 360, 'slow-down'],
  ],
  halfTurns: [[0, 0]],
  flight: [[0, 0]],
  holds: [
    { from: 0.44, to: 0.58, rotationInMiddle: 0 },
    { from: 0.9, to: 1.57, rotationInMiddle: 180 },
  ],
  needleLifted: [
    [0.44, 1],
    [0.54, 0, 'speed-up'],
    [1.92, 0],
    [2, 1],
  ],
  needleSeen: [
    [0.26, 0],
    [0.44, 1, 'slow-down'],
    [1.96, 1],
    [2.1, 0],
  ],
  listening: [
    [0.94, 0],
    [1.04, 1],
    [1.56, 1],
    [1.66, 0],
  ],
  stances: [
    { second: 0.06, stance: TUCKED },
    { second: 0.32, stance: TUCKED },
    { second: 0.42, stance: READY, pace: 'slow-down' },
    { second: 0.52, stance: READY },
    { second: 0.64, stance: FLUNG, pace: 'slow-down' },
    { second: 0.84, stance: FLUNG },
    { second: 0.93, stance: SLAPPED, pace: 'speed-up' },
    { second: 1.05, stance: SLAPPED },
    { second: 1.16, stance: NOD_UP },
    { second: 1.25, stance: SLAPPED },
    { second: 1.34, stance: NOD_UP },
    { second: 1.43, stance: SLAPPED },
    { second: 1.52, stance: READY },
    { second: 1.68, stance: PARTY, pace: 'overshoot' },
    { second: 1.94, stance: PARTY },
    { second: 2.04, stance: TUCKED },
  ],
}

// The light is on the other side of the record. He throws it up, it turns over
// in the air, and lands with the morning on top.
export const RECORD_TO_LIGHT: RecordStory = {
  end: 2.35,
  leap: { start: 0.06, end: 0.36 },
  home: { start: 1.95, end: 2.21 },
  changesAt: 1.22,
  roundness: [
    [0.18, 0],
    [0.42, 1, 'heavy'],
    [1.84, 1],
    [2.1, 0, 'speed-up'],
  ],
  rotation: [
    [1.3, 0],
    [1.38, 10],
    [1.47, -9],
    [1.56, 10],
    [1.66, -9],
    [1.74, 0],
  ],
  halfTurns: [
    [0.56, 0],
    [1.22, 3, 'even'],
  ],
  flight: [
    [0.44, 0],
    [0.54, -0.05],
    [0.88, 0.55, 'slow-down'],
    [1.22, 0, 'speed-up'],
    [1.27, 0.03, 'slow-down'],
    [1.33, 0, 'speed-up'],
  ],
  holds: [
    { from: 0.46, to: 0.55, rotationInMiddle: 0 },
    { from: 1.28, to: 1.72, rotationInMiddle: 0 },
  ],
  needleLifted: [
    [1.24, 1],
    [1.32, 0, 'speed-up'],
    [1.84, 0],
    [1.92, 1],
  ],
  needleSeen: [
    [0.26, 0],
    [0.44, 1, 'slow-down'],
    [1.9, 1],
    [2.04, 0],
  ],
  listening: [
    [1.26, 0],
    [1.36, 1],
    [1.72, 1],
    [1.82, 0],
  ],
  stances: [
    { second: 0.06, stance: TUCKED },
    { second: 0.32, stance: TUCKED },
    { second: 0.42, stance: READY, pace: 'slow-down' },
    { second: 0.54, stance: SLAPPED },
    { second: 0.68, stance: LOOKING_UP, pace: 'overshoot' },
    { second: 1.14, stance: LOOKING_UP },
    { second: 1.24, stance: SLAPPED, pace: 'speed-up' },
    { second: 1.38, stance: NOD_UP },
    { second: 1.47, stance: SLAPPED },
    { second: 1.56, stance: NOD_UP },
    { second: 1.66, stance: SLAPPED },
    { second: 1.78, stance: PARTY, pace: 'overshoot' },
    { second: 1.9, stance: PARTY },
    { second: 2, stance: TUCKED },
  ],
}

export function pickRecordStory(isGettingDark: boolean): RecordStory {
  if (isGettingDark) {
    return RECORD_TO_DARK
  }

  return RECORD_TO_LIGHT
}

export function placeRecord(
  seconds: number,
  story: RecordStory,
  screen: SceneScreen,
): PageRecord {
  return {
    middle: findDeck(screen).middle,
    roundness: readTrack(story.roundness, seconds),
    rotation: readTrack(story.rotation, seconds),
    halfTurns: readTrack(story.halfTurns, seconds),
    flight: readTrack(story.flight, seconds),
  }
}

// He stands in front of the deck, at the lower left of the record. Null while he
// is hidden behind the button.
export function placeDiscJockey(
  seconds: number,
  story: RecordStory,
  screen: SceneScreen,
): DiscJockey | null {
  const { leap, home } = story

  if (seconds <= leap.start || seconds >= home.end) {
    return null
  }

  const { middle, radius } = findDeck(screen)
  const { width, height, button } = screen
  const stance = readStance(story.stances, seconds)
  const largeScale = clamp(Math.min(width, height) / 140, 2, 6)
  const ground = middle.y + radius * 0.93 + 16.5 * largeScale
  const lowestFoot = Math.max(stance.leftFoot.y, stance.rightFoot.y)
  const standing = {
    x: middle.x - radius * 0.7,
    y: ground - lowestFoot * largeScale,
  }

  const gone = readDistanceFromButton(seconds, story)
  const way = mixPoints(button, standing, gone)
  const distance = Math.hypot(standing.x - button.x, standing.y - button.y)
  const jump = distance * 0.42 * gone * (1 - gone)

  return {
    pelvis: { x: way.x, y: way.y - jump },
    scale: mix(SCALE_BEHIND_BUTTON, largeScale, gone),
    stance,
    rightHand: findHandOnRecord(seconds, story, screen),
    isListening: readTrack(story.listening, seconds),
  }
}

function readDistanceFromButton(
  seconds: number,
  { leap, home }: RecordStory,
): number {
  if (seconds < home.start) {
    return slowDown(readShare(seconds, leap.start, leap.end)) ** 1.5
  }

  return 1 - smoothen(readShare(seconds, home.start, home.end)) ** 1.2
}

export function findHandOnRecord(
  seconds: number,
  story: RecordStory,
  screen: SceneScreen,
) {
  const { middle, radius } = findDeck(screen)
  const hold =
    story.holds.find(function isStillToCome({ to }) {
      return seconds < to + SECONDS_TO_GRAB
    }) ?? story.holds[0]

  if (hold == null) {
    return { place: middle, share: 0 }
  }

  const { from, to, rotationInMiddle } = hold
  const secondsOnRecord = clamp(seconds, from, to)
  const turned = readTrack(story.rotation, secondsOnRecord) - rotationInMiddle
  const lifted = readTrack(story.flight, secondsOnRecord) * radius
  const place = placeOnRecord(
    middle,
    radius * HAND_DISTANCE,
    HAND_ANGLE + turned,
  )
  const reached = smoothen(readShare(seconds, from - SECONDS_TO_GRAB, from))
  const letGo = smoothen(readShare(seconds, to, to + SECONDS_TO_GRAB))

  return {
    place: { x: place.x, y: place.y - lifted },
    share: reached * (1 - letGo),
  }
}
