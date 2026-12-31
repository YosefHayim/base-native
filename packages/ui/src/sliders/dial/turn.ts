import { keepBetween } from '../../device/keep-between'
import { FULL_TURN_DEGREES } from '../../motion/angles'

// All angles are degrees. An angle is clockwise from the top of the dial. A turn
// is how far the knob stands from where its scale begins.
export interface DialScale {
  min: number
  max: number
  step: number
  sweep: number
}

export interface DialTick {
  turn: number
  isStep: boolean
}

interface KeyPress {
  key: string
  value: number
  scale: DialScale
}

const TICK_SPACING = 4.5
const FARTHEST_PAST_END = 24
const GIVE_PAST_END = 0.3
const LARGE_MOVES_PER_SCALE = 10

// Sums with decimals end a hair beside the whole number.
const ROUNDING_ROOM = 0.0001

// The open part of the ring is at the bottom. A full circle begins at the top,
// like a clock.
export function readStartAngle(sweep: number): number {
  if (sweep >= FULL_TURN_DEGREES) {
    return 0
  }

  return -sweep / 2
}

export function readFingerAngle(across: number, down: number): number {
  const radians = Math.atan2(across, -down)

  return (radians * 180) / Math.PI
}

// The short way round, also where the angle jumps from 180 to -180.
export function readAngleChange(fromAngle: number, toAngle: number): number {
  const change = toAngle - fromAngle

  if (change > 180) {
    return change - FULL_TURN_DEGREES
  }

  if (change < -180) {
    return change + FULL_TURN_DEGREES
  }

  return change
}

export function readTurnOfValue(value: number, scale: DialScale): number {
  const span = scale.max - scale.min

  if (span <= 0) {
    return 0
  }

  const turn = ((value - scale.min) / span) * scale.sweep

  return keepBetween(turn, 0, scale.sweep)
}

export function readValueAtTurn(turn: number, scale: DialScale): number {
  const span = scale.max - scale.min

  // One single value leaves nothing to turn.
  if (scale.sweep == 0) {
    return scale.min
  }

  const value = scale.min + (turn / scale.sweep) * span

  return keepOnStep(value, scale)
}

// A finger in the open part of the ring gets the end that is nearest.
export function readTurnAtAngle(angle: number, sweep: number): number {
  const turn = readAngleChange(readStartAngle(sweep), angle)

  if (turn >= 0 && turn <= sweep) {
    return turn
  }

  const clockwiseTurn = (turn + FULL_TURN_DEGREES) % FULL_TURN_DEGREES

  if (clockwiseTurn <= sweep) {
    return clockwiseTurn
  }

  const middleOfOpening = (sweep + FULL_TURN_DEGREES) / 2

  if (clockwiseTurn < middleOfOpening) {
    return sweep
  }

  return 0
}

export function keepNearScale(turn: number, sweep: number): number {
  return keepBetween(turn, -FARTHEST_PAST_END, sweep + FARTHEST_PAST_END)
}

// The knob clings to each step and slips quickly to the next one. Past an end it
// gives way only a little.
export function feelTurn(turn: number, scale: DialScale): number {
  if (turn < 0) {
    return turn * GIVE_PAST_END
  }

  if (turn > scale.sweep) {
    return scale.sweep + (turn - scale.sweep) * GIVE_PAST_END
  }

  const nearestStep = readTurnOfValue(readValueAtTurn(turn, scale), scale)
  const stepTurn = readStepTurn(scale)
  const awayInSteps = (turn - nearestStep) / stepTurn
  const slip = 4 * awayInSteps ** 3 * stepTurn

  return nearestStep + slip
}

export function keepOnStep(value: number, scale: DialScale): number {
  const span = scale.max - scale.min
  const stepCount = Math.floor(span / scale.step + ROUNDING_ROOM)
  const nearestStep = Math.round((value - scale.min) / scale.step)
  const stepsFromMin = keepBetween(nearestStep, 0, stepCount)
  const valueOnStep = scale.min + stepsFromMin * scale.step

  return Number(valueOnStep.toFixed(countDecimals(scale)))
}

export function countDecimals(scale: DialScale): number {
  return Math.max(countDecimalsOf(scale.step), countDecimalsOf(scale.min))
}

export function readValueAfterKey({
  key,
  value,
  scale,
}: KeyPress): number | null {
  const tenth = (scale.max - scale.min) / LARGE_MOVES_PER_SCALE
  const largeMove = Math.max(tenth, scale.step)

  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return keepOnStep(value + scale.step, scale)

    case 'ArrowLeft':
    case 'ArrowDown':
      return keepOnStep(value - scale.step, scale)

    case 'PageUp':
      return keepOnStep(value + largeMove, scale)

    case 'PageDown':
      return keepOnStep(value - largeMove, scale)

    case 'Home':
      return scale.min

    case 'End':
      return keepOnStep(scale.max, scale)

    default:
      return null
  }
}

// Few steps get finer ticks between them, and very many steps share ticks.
export function listTicks(scale: DialScale): DialTick[] {
  const stepTurn = readStepTurn(scale)
  const ticksPerStep = Math.max(Math.round(stepTurn / TICK_SPACING), 1)
  let tickTurn = stepTurn / ticksPerStep

  if (tickTurn < TICK_SPACING / 2) {
    tickTurn = scale.sweep / Math.round(scale.sweep / TICK_SPACING)
  }

  const tickCount = Math.floor(scale.sweep / tickTurn + ROUNDING_ROOM) + 1

  return Array.from({ length: tickCount }, function placeTick(_, position) {
    return {
      turn: position * tickTurn,
      isStep: ticksPerStep > 1 && position % ticksPerStep == 0,
    }
  })
}

function readStepTurn(scale: DialScale): number {
  return (scale.step / (scale.max - scale.min)) * scale.sweep
}

function countDecimalsOf(amount: number): number {
  const decimals = String(amount).split('.')[1]

  if (decimals == null) {
    return 0
  }

  return decimals.length
}
