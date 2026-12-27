import type { ReactNode } from 'react'
import { Easing, type StyleProp, type ViewStyle } from 'react-native'

export type MoveCurve = keyof typeof MOVE_CURVES

// Where a movement is at one moment. Every stop of a movement names the same
// looks. The way to a stop takes its milliseconds and follows its curve.
export interface MoveStop {
  milliseconds?: number
  curve?: MoveCurve
  opacity?: number
  translateX?: number
  translateXPercent?: number
  rotateDegrees?: number
  scale?: number
}

export interface EndlessMoveProps {
  // One stop alone stands still. Keep the list the same between renders, or the
  // movement starts again.
  stops: readonly MoveStop[]
  children?: ReactNode
  isPaused?: boolean
  style?: StyleProp<ViewStyle>
}

interface MoveMoment {
  share: number
  look: Required<MoveStop>
}

// The four numbers of a cubic bezier. Phones and browsers read the same ones.
export const MOVE_CURVES = {
  linear: [0, 0, 1, 1],
  easeInOut: [0.42, 0, 0.58, 1],
  sineIn: [0.12, 0, 0.39, 0],
  sineOut: [0.61, 1, 0.88, 1],
  sineInOut: [0.37, 0, 0.63, 1],
  cubicOut: [1 / 3, 1, 2 / 3, 1],
  // The part of cubicOut up to half of the way.
  cubicOutBeginning: [1 / 3, 0.413, 2 / 3, 0.74],
} as const

const STEPS_ON_A_CURVE = [
  0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1,
] as const

export function readRoundMilliseconds(stops: readonly MoveStop[]) {
  return stops.reduce(function addStop(total, { milliseconds = 0 }) {
    return total + milliseconds
  }, 0)
}

export function namesOpacity(stop: MoveStop) {
  return stop.opacity != null
}

// A movement that only fades leaves the transform to the app's own style.
export function namesTransform(stop: MoveStop) {
  return (
    stop.translateX != null ||
    stop.translateXPercent != null ||
    stop.rotateDegrees != null ||
    stop.scale != null
  )
}

export function completeStop(stop: MoveStop): Required<MoveStop> {
  return {
    milliseconds: 0,
    curve: 'linear',
    opacity: 1,
    translateX: 0,
    translateXPercent: 0,
    rotateDegrees: 0,
    scale: 1,
    ...stop,
  }
}

// A phone goes in straight lines from moment to moment. A curved way gets ten
// of them, which is as smooth as the eye can see.
export function listMoveMoments(stops: readonly MoveStop[]): MoveMoment[] {
  const roundMilliseconds = readRoundMilliseconds(stops)
  const moments: MoveMoment[] = []
  let passedMilliseconds = 0
  let lastStop: Required<MoveStop> | null = null

  for (const stop of stops.map(completeStop)) {
    if (lastStop == null) {
      moments.push({ share: 0, look: stop })
      lastStop = stop
      continue
    }

    const [startX, startY, endX, endY] = MOVE_CURVES[stop.curve]
    const curve = Easing.bezier(startX, startY, endX, endY)

    for (const step of listSteps(stop.curve)) {
      const milliseconds = passedMilliseconds + step * stop.milliseconds

      moments.push({
        share: milliseconds / roundMilliseconds,
        look: findLookBetween(lastStop, stop, curve(step)),
      })
    }

    passedMilliseconds += stop.milliseconds
    lastStop = stop
  }

  if (moments.length == 1 && lastStop != null) {
    moments.push({ share: 1, look: lastStop })
  }

  return moments
}

function listSteps(curve: MoveCurve): readonly number[] {
  if (curve == 'linear') {
    return [1]
  }

  return STEPS_ON_A_CURVE
}

function findLookBetween(
  from: Required<MoveStop>,
  to: Required<MoveStop>,
  progress: number,
): Required<MoveStop> {
  function between(start: number, end: number) {
    return start + (end - start) * progress
  }

  return {
    ...to,
    opacity: between(from.opacity, to.opacity),
    translateX: between(from.translateX, to.translateX),
    translateXPercent: between(from.translateXPercent, to.translateXPercent),
    rotateDegrees: between(from.rotateDegrees, to.rotateDegrees),
    scale: between(from.scale, to.scale),
  }
}
