import {
  type DialScale,
  readTurnOfValue,
  readValueAtTurn,
} from '../../sliders/dial/turn'
import { readRollDistance } from '../../sliders/wheel-picker/roll'

interface WheelRange {
  min: number
  max: number
  step: number
}

export interface WheelMark {
  value: number
  // Clockwise from the top, in degrees. The mark at 0 is the chosen one.
  angle: number
}

interface WheelRelease {
  turn: number
  // Degrees per millisecond, at the moment the finger lets go.
  speed: number
  scale: DialScale
}

// Room for one engraved value, by how many letters it has.
const NARROW_STEP_DEGREES = 22
const DEGREES_PER_LETTER = 5
const LETTERS_IN_NARROW_STEP = 2
const WIDEST_STEP_DEGREES = 60

// Marks come and go at the bottom, where the hand covers them.
const FARTHEST_MARK = 150

// Unlike a dial, this wheel turns around as often as its values need.
export function createWheelScale(
  { min, max, step }: WheelRange,
  longestLabel: number,
): DialScale {
  const stepCount = Math.max((max - min) / step, 0)

  return { min, max, step, sweep: stepCount * readStepDegrees(longestLabel) }
}

function readStepDegrees(longestLabel: number): number {
  const moreLetters = Math.max(longestLabel - LETTERS_IN_NARROW_STEP, 0)
  const degrees = NARROW_STEP_DEGREES + moreLetters * DEGREES_PER_LETTER

  return Math.min(degrees, WIDEST_STEP_DEGREES)
}

// The values around the wheel, as they stand while it is turned this far.
export function listWheelMarks(turn: number, scale: DialScale): WheelMark[] {
  if (scale.sweep == 0) {
    return [{ value: scale.min, angle: 0 }]
  }

  const stepDegrees = (scale.step / (scale.max - scale.min)) * scale.sweep
  const marksPerSide = Math.floor(FARTHEST_MARK / stepDegrees)
  const chosenTurn = readTurnOfValue(readValueAtTurn(turn, scale), scale)

  const places = Array.from(
    { length: marksPerSide * 2 + 1 },
    function readPlace(_, position) {
      return position - marksPerSide
    },
  )

  return places
    .map(function findMarkTurn(place) {
      return chosenTurn + place * stepDegrees
    })
    .filter(function isOnScale(markTurn) {
      return markTurn > -ROUNDING_ROOM && markTurn < scale.sweep + ROUNDING_ROOM
    })
    .map(function placeMark(markTurn) {
      return { value: readValueAtTurn(markTurn, scale), angle: markTurn - turn }
    })
}

// A wheel that was given a push rolls on, and stops on a value.
export function readRestingValue({ turn, speed, scale }: WheelRelease): number {
  return readValueAtTurn(turn + readRollDistance(speed), scale)
}

// Sums with decimals end a hair beside the whole number.
const ROUNDING_ROOM = 0.01
