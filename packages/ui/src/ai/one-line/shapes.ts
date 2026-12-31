import { keepBetween } from '../../device/keep-between'
import { FULL_TURN } from '../../motion/angles'

// The shapes the line can take. `along` goes from 0 at the start of the line to
// 1 at its end. The room goes from -1 to 1, and `depth` says which part is on top.

export interface LinePoint {
  x: number
  y: number
  depth: number
}

interface Braid {
  // How many times the line swings out and in on its whole way.
  waves: number
  radius: number
  // 0 is a plain circle.
  swing: number
}

// How much of each direction of the knot is seen across and down the sheet.
interface HeldKnot {
  knot: Braid
  acrossFromX: number
  acrossFromY: number
  acrossFromDepth: number
  downFromX: number
  downFromY: number
  downFromDepth: number
}

interface Curl {
  // How far around the whole line goes.
  turn: number
  radius: number
  lean: number
  centerX: number
  centerY: number
}

interface Letter {
  // A letter such as g goes below the line, so its height is negative.
  height: number
  // How far its loop swings back. Around 1 it is a wave without a loop.
  loop: number
}

interface Writing {
  // How many letters the pen has written since it began.
  writtenLetters: number
  // How loud the voice was at each letter.
  letterLoudness: readonly number[]
}

const LAPS = 3
const KNOT_THICKNESS = 0.12

export const CIRCLE_RADIUS = 0.68

const CIRCLE_LENGTH = CIRCLE_RADIUS * FULL_TURN * LAPS

// Fewer waves than this never lie on top of each other, so no lap goes under.
const FLAT_SWING = 0.05

// Every one is a real knot, with 4, 10, 8, 16 and 14 crossings. They all go
// around three times, as the circle does, so one flows into the next.
const KNOTS: readonly Braid[] = [
  { waves: 2, radius: 0.57, swing: 0.54 },
  { waves: 5, radius: 0.62, swing: 0.42 },
  { waves: 4, radius: 0.6, swing: 0.47 },
  { waves: 8, radius: 0.67, swing: 0.32 },
  { waves: 7, radius: 0.65, swing: 0.35 },
]

// The hand writes these over and over: l e m m e g u l l e u y e l
const LETTERS: readonly Letter[] = [
  { height: 1, loop: 3.6 },
  { height: 0.44, loop: 3.2 },
  { height: 0.32, loop: 1.1 },
  { height: 0.35, loop: 1 },
  { height: 0.46, loop: 3.4 },
  { height: -0.66, loop: 3.4 },
  { height: 0.36, loop: 1.3 },
  { height: 0.92, loop: 3.8 },
  { height: 0.96, loop: 3.6 },
  { height: 0.44, loop: 3.4 },
  { height: 0.3, loop: 0.9 },
  { height: -0.74, loop: 3.6 },
  { height: 0.46, loop: 3 },
  { height: 0.84, loop: 3.4 },
]

export const LETTERS_IN_VIEW = 10

const WRITING_START = -0.92
const WRITING_WIDTH = 1.66
const WRITING_HEIGHT = 0.96
const BASE_LINE = 0.17
const SLANT = 0.2

// Three laps of a circle that weave over and under each other.
export function readBraidPoint(along: number, braid: Braid): LinePoint {
  const turn = along * FULL_TURN
  const angle = turn * LAPS
  const wave = Math.cos(turn * braid.waves)
  const reach = braid.radius * (1 + braid.swing * wave)
  const openness = limitShare((braid.swing - FLAT_SWING) * 5)

  return {
    x: Math.sin(angle) * reach,
    y: -Math.cos(angle) * reach,
    depth: Math.sin(turn * braid.waves * 2) * openness,
  }
}

// A knot in the hand, turned slowly to look at it from all sides. The turn is
// the same for the whole line, so it is worked out once for each picture.
export function holdKnot(knotNumber: number, seconds: number): HeldKnot {
  const spin = seconds * 0.2
  const lean = Math.cos(seconds * 0.55) * 0.5
  const tilt = Math.sin(seconds * 0.7) * 0.5

  return {
    knot: pickInTurn(KNOTS, knotNumber),
    acrossFromX: Math.cos(spin) * Math.cos(lean),
    acrossFromY: -Math.sin(spin) * Math.cos(lean),
    acrossFromDepth: Math.sin(lean) * KNOT_THICKNESS,
    downFromX: Math.sin(spin) * Math.cos(tilt),
    downFromY: Math.cos(spin) * Math.cos(tilt),
    downFromDepth: Math.sin(tilt) * KNOT_THICKNESS,
  }
}

export function readKnotPoint(along: number, held: HeldKnot): LinePoint {
  const { x, y, depth } = readBraidPoint(along, held.knot)

  return {
    x:
      x * held.acrossFromX +
      y * held.acrossFromY +
      depth * held.acrossFromDepth,
    y: x * held.downFromX + y * held.downFromY + depth * held.downFromDepth,
    depth,
  }
}

// Between writing and the circle the line is one even arc. At 0 it is straight,
// and at 1 it has gone around three times.
export function bendCurl(share: number): Curl {
  const turn = Math.max(share, 0.001) * LAPS * FULL_TURN
  const length = WRITING_WIDTH + (CIRCLE_LENGTH - WRITING_WIDTH) * share * share
  const radius = length / turn
  const lean = share * Math.PI

  const straightMiddle = readStraightPoint(0.5)
  const roundMiddle = {
    x: Math.sin(lean) * radius,
    y: -Math.cos(lean) * radius,
    depth: 0,
  }
  const middle = blendPoints(
    straightMiddle,
    roundMiddle,
    smoothShare(share / 0.4),
  )

  return {
    turn,
    radius,
    lean,
    centerX: middle.x - roundMiddle.x,
    centerY: middle.y - roundMiddle.y,
  }
}

export function readCurlPoint(along: number, curl: Curl): LinePoint {
  const angle = (along - 0.5) * curl.turn + curl.lean

  return {
    x: curl.centerX + Math.sin(angle) * curl.radius,
    y: curl.centerY - Math.cos(angle) * curl.radius,
    depth: 0,
  }
}

// The pen is at the right end, and what it wrote moves away to the left.
export function readWritingPoint(along: number, writing: Writing): LinePoint {
  const straightPoint = readStraightPoint(along)
  const place = writing.writtenLetters - (1 - along) * LETTERS_IN_VIEW
  const letterNumber = Math.floor(place)
  const letter = pickInTurn(LETTERS, letterNumber)

  // The oldest letters are pulled straight again at the start of the line.
  const age = smoothShare(along * 5)
  const loudness = (writing.letterLoudness[letterNumber] ?? 0) * age

  const stroke = (place - letterNumber) * FULL_TURN
  const rise = (1 - Math.cos(stroke)) * 0.5 * letter.height * loudness
  const letterWidth = WRITING_WIDTH / LETTERS_IN_VIEW
  const loopWidth = (letter.loop * letterWidth) / FULL_TURN
  const swing = Math.sin(stroke) * loopWidth * Math.sqrt(loudness)

  return {
    x: straightPoint.x + swing + rise * SLANT,
    y: straightPoint.y - rise * WRITING_HEIGHT,
    depth: 0,
  }
}

export function readStraightPoint(along: number): LinePoint {
  return { x: WRITING_START + along * WRITING_WIDTH, y: BASE_LINE, depth: 0 }
}

export function blendPoints(
  from: LinePoint,
  to: LinePoint,
  share: number,
): LinePoint {
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    depth: from.depth + (to.depth - from.depth) * share,
  }
}

export function limitShare(share: number): number {
  return keepBetween(share, 0, 1)
}

// Starts and ends softly.
export function smoothShare(share: number): number {
  const limitedShare = limitShare(share)

  return limitedShare * limitedShare * (3 - 2 * limitedShare)
}

// After the last one it begins again with the first.
function pickInTurn<Shape>(shapes: readonly Shape[], number: number): Shape {
  const place = ((number % shapes.length) + shapes.length) % shapes.length

  return shapes[place] as Shape
}
