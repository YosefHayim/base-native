export interface CameraZoomStep {
  // What the camera of the app takes. Expo's camera counts from 0 to 1.
  value: number
  label: string
}

interface FilmingSlide {
  startPlace: number
  movedUp: number
  stepCount: number
}

const POINTS_PER_STEP = 90

// Steps are rarely even: 1×, 2× and 5× stand side by side at the same distance.
// So a place counts steps: 0 is the first one, 1.5 halfway from second to third.
export function readZoomPlace(
  zoom: number,
  steps: readonly CameraZoomStep[],
): number {
  for (const [index, step] of steps.entries()) {
    const next = steps[index + 1]

    if (next == null || zoom <= step.value) {
      return index
    }

    if (zoom < next.value) {
      return index + (zoom - step.value) / (next.value - step.value)
    }
  }

  return 0
}

export function readZoomAtPlace(
  place: number,
  steps: readonly CameraZoomStep[],
): number {
  const lastPlace = Math.max(steps.length - 1, 0)
  const placeOnScale = Math.min(Math.max(place, 0), lastPlace)
  const index = Math.floor(placeOnScale)
  const step = steps[index]
  const next = steps[index + 1]

  if (step == null) {
    return 0
  }

  if (next == null) {
    return step.value
  }

  return step.value + (next.value - step.value) * (placeOnScale - index)
}

// A thumb that films has no second finger, so it slides up to come closer.
export function slideWhileFilming({
  startPlace,
  movedUp,
  stepCount,
}: FilmingSlide): number {
  const nextPlace = startPlace + movedUp / POINTS_PER_STEP
  const lastPlace = Math.max(stepCount - 1, 0)

  return Math.min(Math.max(nextPlace, 0), lastPlace)
}

export function formatFilmedTime(seconds: number): string {
  const wholeSeconds = Math.floor(seconds)
  const minutes = Math.floor(wholeSeconds / 60)
  const restSeconds = String(wholeSeconds % 60).padStart(2, '0')

  return `${minutes}:${restSeconds}`
}
