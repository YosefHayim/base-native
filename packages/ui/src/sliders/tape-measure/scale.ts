import { keepBetween } from '../../device/keep-between'

export interface TapeScale {
  min: number
  max: number
  step: number
}

interface TickWindow {
  position: number
  step: number
  ticksBefore: number
  ticksAfter: number
}

// Past an end the tape gives only this share of the pull, and never more than
// a few steps.
const RESISTANCE = 0.25
const MOST_STRETCH_STEPS = 4

// Steps count from zero, like the lines printed on a tape. An end that is not
// on a line itself is out of reach: the tape rests on the last line before it.
export function settleOnStep(position: number, scale: TapeScale): number {
  const nearestStep = Math.round(position / scale.step)
  const firstStep = Math.ceil(roundAway(scale.min / scale.step))
  const lastStep = Math.floor(roundAway(scale.max / scale.step))
  const wholeSteps = Math.min(Math.max(nearestStep, firstStep), lastStep)
  const onStep = roundAway(wholeSteps * scale.step)

  return keepInside(onStep, scale)
}

export function keepInside(position: number, scale: TapeScale): number {
  return keepBetween(position, scale.min, scale.max)
}

export function resistAtEnds(position: number, scale: TapeScale): number {
  const inside = keepInside(position, scale)
  const beyond = (position - inside) * RESISTANCE
  const mostStretch = MOST_STRETCH_STEPS * scale.step
  const stretch = Math.min(Math.max(beyond, -mostStretch), mostStretch)

  return inside + stretch
}

// The printed lines near the window, counted in steps from zero.
export function listNearTicks({
  position,
  step,
  ticksBefore,
  ticksAfter,
}: TickWindow): number[] {
  const middleTick = Math.round(position / step)
  const firstTick = Math.max(middleTick - ticksBefore, 0)
  const lastTick = middleTick + ticksAfter
  const tickCount = Math.max(lastTick - firstTick + 1, 0)

  return Array.from({ length: tickCount }, function countUp(_, offset) {
    return firstTick + offset
  })
}

export function readTickValue(tick: number, step: number): number {
  return roundAway(tick * step)
}

export function readKeyTarget(
  key: string,
  settledValue: number,
  scale: TapeScale & { pageSteps: number; isRightToLeft: boolean },
): number | null {
  let forwardKey = 'ArrowRight'
  let backwardKey = 'ArrowLeft'

  if (scale.isRightToLeft) {
    forwardKey = 'ArrowLeft'
    backwardKey = 'ArrowRight'
  }

  const page = scale.step * scale.pageSteps

  if (key == forwardKey || key == 'ArrowUp') {
    return settleOnStep(settledValue + scale.step, scale)
  }

  if (key == backwardKey || key == 'ArrowDown') {
    return settleOnStep(settledValue - scale.step, scale)
  }

  if (key == 'PageUp') {
    return settleOnStep(settledValue + page, scale)
  }

  if (key == 'PageDown') {
    return settleOnStep(settledValue - page, scale)
  }

  if (key == 'Home') {
    return settleOnStep(scale.min, scale)
  }

  if (key == 'End') {
    return settleOnStep(scale.max, scale)
  }

  return null
}

// 0.1 * 3 must read as 0.3.
function roundAway(position: number): number {
  return Number(position.toFixed(6))
}
