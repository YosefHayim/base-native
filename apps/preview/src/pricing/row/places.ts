import { rowPlaces } from '@/pricing/booking-app/screens'
import { pickPlace } from '@/pricing/pick-place'

export interface ShownPlaces {
  first: number
  count: number
}

const SPARE_PLACES = 1
const MOST_SHOWN_PLACES = 10

// The row has no end: place 37 holds what place 0 holds, and so does -37.
export function findLapPlace(place: number) {
  const { length } = rowPlaces

  return ((place % length) + length) % length
}

export function readRowPlace(place: number) {
  return pickPlace(rowPlaces, findLapPlace(place))
}

// Only what can be seen exists, and one more on both sides.
export function pickShownPlaces(
  leftPlace: number,
  placesInWindow: number,
): ShownPlaces {
  const first = Math.floor(leftPlace) - SPARE_PLACES
  const last = Math.floor(leftPlace + placesInWindow) + SPARE_PLACES

  return { first, count: Math.min(MOST_SHOWN_PLACES, last - first + 1) }
}

export function listShownPlaces({ first, count }: ShownPlaces) {
  const places: number[] = []

  for (const offset of new Array(count).keys()) {
    places.push(first + offset)
  }

  return places
}

// On a page that reads from right to left the next screen stands on the left.
export function findWay(key: string, direction: 1 | -1): 1 | -1 | null {
  if (key != 'ArrowLeft' && key != 'ArrowRight') {
    return null
  }

  const isForward = (key == 'ArrowRight') == (direction == 1)

  if (isForward) {
    return 1
  }

  return -1
}

// The words between the two sides of the app can't be opened.
export function findNextScreen(place: number, way: 1 | -1) {
  if (readRowPlace(place + way).kind == 'side') {
    return place + way * 2
  }

  return place + way
}
