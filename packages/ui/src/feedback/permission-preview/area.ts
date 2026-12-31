import type { LocationPrecision } from '../permission-preview-picture'

export const AREA_RADIUS = 58
export const PERSON_DOT_RADIUS = 8

// Where the middle of the area is, counted from the person, and how wide it is.
// The approximate area is drawn beside the person, so its middle doesn't give
// them away.
export function placeArea(precision: LocationPrecision) {
  if (precision == 'exact') {
    return { across: 0, down: 0, radius: 16 }
  }

  return { across: 22, down: -10, radius: AREA_RADIUS }
}
