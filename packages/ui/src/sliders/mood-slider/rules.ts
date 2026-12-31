// The sums behind a mood slider: where it rests and what a key or a drag does.
import { keepBetween } from '../../device/keep-between'

interface MoodMove {
  startMood: number
  movedRight: number
  travel: number
  isRightToLeft: boolean
}

interface MoodKey {
  key: string
  mood: number
  step: number
  isRightToLeft: boolean
}

const SHORTEST_STRIDE = 5
const MOST_RESTS = 11

export function keepInRange(mood: number): number {
  return keepBetween(mood, 0, 100)
}

// Both ends can always be reached, also when the steps do not fit in 100.
export function settleMood(mood: number, step: number): number {
  if (mood >= 100) {
    return 100
  }

  if (step <= 0) {
    return keepInRange(mood)
  }

  const nearestRest = Math.round(mood / step) * step

  return keepInRange(nearestRest)
}

export function readWordIndex(mood: number, wordCount: number): number {
  return Math.round((mood / 100) * (wordCount - 1))
}

// The places where the face can rest. Too many of them would be a dotted line.
export function listRests(step: number): number[] {
  if (step < 100 / (MOST_RESTS - 1)) {
    return []
  }

  const stepsBeforeEnd = Math.ceil(100 / step)
  const restsBeforeEnd = Array.from(
    { length: stepsBeforeEnd },
    function placeRest(_empty, restIndex) {
      return restIndex * step
    },
  )

  return [...restsBeforeEnd, 100]
}

export function moveMood({
  startMood,
  movedRight,
  travel,
  isRightToLeft,
}: MoodMove): number {
  if (travel <= 0) {
    return startMood
  }

  const movedShare = (movedRight / travel) * 100

  if (isRightToLeft) {
    return keepInRange(startMood - movedShare)
  }

  return keepInRange(startMood + movedShare)
}

// One in a hundred cannot be seen on a face, so a key goes a little further.
export function readStride(step: number): number {
  return Math.max(step, SHORTEST_STRIDE)
}

export function readKeyedMood({
  key,
  mood,
  step,
  isRightToLeft,
}: MoodKey): number | null {
  const stride = readStride(step)

  switch (key) {
    case 'ArrowUp':
      return mood + stride

    case 'ArrowDown':
      return mood - stride

    case 'ArrowRight':
      if (isRightToLeft) {
        return mood - stride
      }

      return mood + stride

    case 'ArrowLeft':
      if (isRightToLeft) {
        return mood + stride
      }

      return mood - stride

    case 'Home':
      return 0

    case 'End':
      return 100

    default:
      return null
  }
}
