import { drawLine } from './one-line-pen'
import {
  bendCurl,
  blendPoints,
  CIRCLE_RADIUS,
  holdKnot,
  LETTERS_IN_VIEW,
  type LinePoint,
  limitShare,
  readBraidPoint,
  readCurlPoint,
  readKnotPoint,
  readStraightPoint,
  readWritingPoint,
  smoothShare,
} from './one-line-shapes'
import type { SceneMoment } from './use-living-picture'
import type { VoiceOrbState } from './voice-orb-motion'

// The hand that holds the line: which shape it makes, and how it gets there.
export interface Hand {
  points: LinePoint[]
  state: VoiceOrbState
  // The line opens to write, closes to a circle, or stays closed.
  change: 'opening' | 'closing' | 'staying closed'
  pointsBeforeChange: LinePoint[]
  secondsInChange: number
  knotNumber: number
  secondsInKnot: number
  // The voice of the last second, the newest first.
  heardLevels: number[]
  secondsUnheard: number
  writtenLetters: number
  letterLoudness: number[]
  openness: number
  softness: number
  // The bright part runs through the knots, and sits at the pen in writing.
  brightness: number
  brightMiddle: number
}

interface LinePicture {
  line: string
  bright: string
  softness: number
}

interface CurlingLine {
  closedPoints: readonly LinePoint[]
  writtenPoints: readonly LinePoint[]
  // 0 while it is straight, 1 when it is round.
  curlShare: number
}

const POINT_COUNT = 380
// The line runs a little over its own start, so no seam shows.
const CLOSED_LENGTH = 1.003

const CHANGE_SECONDS = 1.1
// The change begins at one place of the line and runs along it.
const LAST_POINT_WAITS = 0.45
const KNOT_SECONDS = 2.2

const VOICE_WAVES = 14
const LOUDEST_SWING = 0.36
const REST_LOOSENESS = 0.03

const HEARING_STEP = 1 / 60
const HEARD_STEPS = 60
const LETTERS_PER_SECOND = 3.6
// Quieter than this the pen only draws its line on.
const SILENCE = 0.06
const BRIGHT_LENGTH = 0.075

// What it said last, so a hand that starts by speaking has words on the paper.
const LAST_WORDS = [0, 0.8, 1, 1, 0.9, 0.9, 0.1, 0.8, 1, 1, 0.9]

export function createHand(state: VoiceOrbState): Hand {
  const hand: Hand = {
    points: [],
    state,
    change: 'staying closed',
    pointsBeforeChange: [],
    secondsInChange: CHANGE_SECONDS,
    knotNumber: 1,
    secondsInKnot: 0,
    heardLevels: Array<number>(HEARD_STEPS).fill(0),
    secondsUnheard: 0,
    writtenLetters: LETTERS_IN_VIEW + 0.55,
    letterLoudness: [...LAST_WORDS],
    openness: 0,
    softness: 0,
    brightness: 0,
    brightMiddle: 0.4,
  }

  if (state == 'listening') {
    hand.heardLevels = hand.heardLevels.map(function speakWords(_, stepsAgo) {
      return 0.5 + 0.3 * Math.cos(stepsAgo * 0.2)
    })
  }

  if (state == 'thinking') {
    hand.softness = 1
    hand.brightness = 1
  }

  if (state == 'speaking') {
    hand.openness = 1
    hand.brightness = 1
    hand.brightMiddle = 1
  }

  hand.points = readShape(hand, 0)

  return hand
}

export function moveHand(hand: Hand, moment: SceneMoment) {
  if (hand.state != moment.state) {
    beginState(hand, moment.state)
  }

  hearVoice(hand, moment)
  hand.secondsInChange += moment.step

  if (hand.state == 'thinking') {
    tryNextKnot(hand, moment.step)
  }

  if (hand.state == 'speaking') {
    writeLetters(hand, moment)
  }

  moveBrightPart(hand, moment.step)

  const shape = readShape(hand, moment.seconds)

  hand.points = followShape(hand, shape)
}

export function drawHand(hand: Hand, side: number): LinePicture {
  const halfLength = (hand.brightness * BRIGHT_LENGTH) / 2
  const texts = drawLine({
    points: hand.points,
    openness: hand.openness,
    brightFrom: hand.brightMiddle - halfLength,
    brightTo: hand.brightMiddle + halfLength,
    side,
  })

  return { ...texts, softness: hand.softness }
}

function beginState(hand: Hand, state: VoiceOrbState) {
  hand.change = pickChange(hand.state, state)
  hand.state = state
  hand.secondsInKnot = 0
  beginChange(hand)

  // The paper is empty when it begins to speak.
  if (state == 'speaking') {
    hand.letterLoudness = []
    hand.writtenLetters = LETTERS_IN_VIEW
  }
}

function beginChange(hand: Hand) {
  hand.pointsBeforeChange = hand.points
  hand.secondsInChange = 0
}

function pickChange(from: VoiceOrbState, to: VoiceOrbState): Hand['change'] {
  if (to == 'speaking') {
    return 'opening'
  }

  if (from == 'speaking') {
    return 'closing'
  }

  return 'staying closed'
}

function hearVoice(hand: Hand, { level, step }: SceneMoment) {
  hand.secondsUnheard += step

  while (hand.secondsUnheard >= HEARING_STEP) {
    hand.heardLevels.unshift(level)
    hand.heardLevels.pop()
    hand.secondsUnheard -= HEARING_STEP
  }
}

function readHeardLevel(hand: Hand, secondsAgo: number): number {
  const stepsAgo = secondsAgo / HEARING_STEP
  const newerStep = Math.floor(stepsAgo)
  const newerLevel = hand.heardLevels[newerStep] ?? 0
  const olderLevel = hand.heardLevels[newerStep + 1] ?? 0

  return newerLevel + (olderLevel - newerLevel) * (stepsAgo - newerStep)
}

function tryNextKnot(hand: Hand, step: number) {
  hand.secondsInKnot += step

  if (hand.secondsInKnot > KNOT_SECONDS) {
    hand.secondsInKnot = 0
    hand.knotNumber += 1
    hand.change = 'staying closed'
    beginChange(hand)
  }
}

function writeLetters(hand: Hand, { level, step }: SceneMoment) {
  hand.writtenLetters += LETTERS_PER_SECOND * step

  if (level < SILENCE) {
    return
  }

  const letterNumber = Math.floor(hand.writtenLetters)
  const loudnessBefore = hand.letterLoudness[letterNumber] ?? 0
  const loudness = Math.max(loudnessBefore, limitShare(0.4 + level))
  const share = limitShare(step * 16)

  hand.letterLoudness[letterNumber] =
    loudnessBefore + (loudness - loudnessBefore) * share
}

function moveBrightPart(hand: Hand, step: number) {
  const share = limitShare(step * 5)
  let wantedBrightness = 0
  let wantedOpenness = 0
  let wantedSoftness = 0

  if (hand.state == 'thinking') {
    wantedBrightness = 1
    wantedSoftness = 1
    hand.brightMiddle += step * 0.17

    if (hand.brightMiddle > 1 + BRIGHT_LENGTH / 2) {
      hand.brightMiddle -= 1
    }
  }

  if (hand.state == 'speaking') {
    wantedBrightness = 1
    wantedOpenness = 1
    hand.brightMiddle += (1 - hand.brightMiddle) * share
  }

  hand.brightness += (wantedBrightness - hand.brightness) * share
  hand.openness += (wantedOpenness - hand.openness) * share
  hand.softness += (wantedSoftness - hand.softness) * share
}

function readShape(hand: Hand, seconds: number): LinePoint[] {
  const heldKnot = holdKnot(hand.knotNumber, seconds)

  return Array.from({ length: POINT_COUNT }, function placePoint(_, index) {
    const along = index / (POINT_COUNT - 1)

    if (hand.state == 'speaking') {
      return readWritingPoint(along, hand)
    }

    if (hand.state == 'thinking') {
      return readKnotPoint(along * CLOSED_LENGTH, heldKnot)
    }

    return readCirclePoint(hand, along * CLOSED_LENGTH, seconds)
  })
}

// The voice comes from below and climbs up both sides of the circle.
function readCirclePoint(hand: Hand, along: number, seconds: number) {
  const lap = (along * 3) % 1
  const shareFromBottom = Math.abs(lap - 0.5) * 2
  const loudness = readHeardLevel(hand, shareFromBottom * 0.4)
  const nearness = 1 - shareFromBottom * 0.45
  const breath = 1 + Math.sin(seconds * 1.1) * 0.012
  // At rest the laps lie loosely on each other, like a ring drawn three times.
  const looseness = Math.cos(along * Math.PI * 4 + seconds * 0.35)

  return readBraidPoint(along, {
    waves: VOICE_WAVES,
    radius: CIRCLE_RADIUS * (breath + looseness * REST_LOOSENESS),
    swing: loudness * nearness * LOUDEST_SWING,
  })
}

function followShape(hand: Hand, shape: LinePoint[]): LinePoint[] {
  if (hand.secondsInChange >= CHANGE_SECONDS) {
    return shape
  }

  const share = smoothShare(hand.secondsInChange / CHANGE_SECONDS)

  if (hand.change == 'opening') {
    return curlLine({
      closedPoints: hand.pointsBeforeChange,
      writtenPoints: shape,
      curlShare: 1 - share,
    })
  }

  if (hand.change == 'closing') {
    return curlLine({
      closedPoints: shape,
      writtenPoints: hand.pointsBeforeChange,
      curlShare: share,
    })
  }

  return shape.map(function movePoint(target, index) {
    const along = index / (POINT_COUNT - 1)
    const start = hand.pointsBeforeChange[index]
    // Both ends of a closed line move together, so it stays closed.
    const turnToMove = 1 - Math.abs(along * 2 - 1)
    const seconds = hand.secondsInChange - turnToMove * LAST_POINT_WAITS
    const moved = smoothShare(seconds / (CHANGE_SECONDS - LAST_POINT_WAITS))

    return blendPoints(start ?? target, target, moved)
  })
}

// The letters lie down on the line while it curls up, and the circle or the
// knot comes out of the curl at its end.
function curlLine({ closedPoints, writtenPoints, curlShare }: CurlingLine) {
  const curl = bendCurl(curlShare)
  const letterShare = 1 - smoothShare(curlShare * 4)
  const closedShare = smoothShare((curlShare - 0.6) / 0.4)

  return closedPoints.map(function curlPoint(closedPoint, index) {
    const along = index / (POINT_COUNT - 1)
    const curlPoint = readCurlPoint(along, curl)
    const straightPoint = readStraightPoint(along)
    const writtenPoint = writtenPoints[index] ?? straightPoint
    const letterPoint = {
      x: curlPoint.x + (writtenPoint.x - straightPoint.x) * letterShare,
      y: curlPoint.y + (writtenPoint.y - straightPoint.y) * letterShare,
      depth: writtenPoint.depth * letterShare,
    }

    return blendPoints(letterPoint, closedPoint, closedShare)
  })
}
