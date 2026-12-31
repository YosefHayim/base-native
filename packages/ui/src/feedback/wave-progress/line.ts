import { keepBetween } from '../../device/keep-between'

interface WaveRequest {
  value: number | null
  paused: boolean
}

interface WaveShape {
  length: number
  height: number
  waveLength: number
  middle: number
}

interface PointOnWave {
  distance: number
  height: number
  waveLength: number
}

const EMPTY = 0
const FULL = 100

// Close to both ends the wave has no room to look like one.
const CALM_ENDS = 8
const STEPS_PER_WAVE = 16

export function limitDone(value: number | null): number {
  if (value == null) {
    return FULL
  }

  return keepBetween(value, EMPTY, FULL)
}

// How much of its height the wave has: all of it at work, nothing at rest.
export function pickWaveShare({ value, paused }: WaveRequest): number {
  if (paused) {
    return 0
  }

  if (value == null) {
    return 1
  }

  const done = limitDone(value)
  const nearestEnd = Math.min(done - EMPTY, FULL - done)

  return Math.min(nearestEnd / CALM_ENDS, 1)
}

export function readWaveOffset({
  distance,
  height,
  waveLength,
}: PointOnWave): number {
  const turn = (distance / waveLength) * Math.PI * 2

  return Math.sin(turn) * height
}

// The line goes on for one more wave, so it can travel by a whole wave and
// start again without a jump.
export function drawWave({
  length,
  height,
  waveLength,
  middle,
}: WaveShape): string {
  const stepLength = waveLength / STEPS_PER_WAVE
  const stepCount = Math.ceil((length + waveLength) / stepLength)

  const points = Array.from(
    { length: stepCount + 1 },
    function placePoint(_, step) {
      const distance = step * stepLength
      const offset = readWaveOffset({ distance, height, waveLength })

      return `${distance.toFixed(2)} ${(middle + offset).toFixed(2)}`
    },
  )

  return `M${points.join('L')}`
}

// Where one point of the line goes while a whole wave passes under it.
export function listOffsetsOfOneWave(point: PointOnWave): number[] {
  return Array.from({ length: STEPS_PER_WAVE + 1 }, function readStep(_, step) {
    const travelled = (step / STEPS_PER_WAVE) * point.waveLength
    const distance = point.distance + travelled

    return readWaveOffset({ ...point, distance })
  })
}

export function listMomentsOfOneWave(): number[] {
  return Array.from({ length: STEPS_PER_WAVE + 1 }, function readStep(_, step) {
    return step / STEPS_PER_WAVE
  })
}
