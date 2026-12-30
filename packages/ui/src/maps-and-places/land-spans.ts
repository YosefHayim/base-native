import { PACKED_LAND, STEP_LETTERS, STEPS_PER_DEGREE } from './land-outlines'

interface Corner {
  longitude: number
  latitude: number
}

interface LandOutline {
  corners: readonly Corner[]
  northernmost: number
  southernmost: number
}

// One stretch of land along a line of latitude.
export interface LandSpan {
  west: number
  east: number
}

const NO_STEP = (STEP_LETTERS.length - 1) / 2

const land = { outlines: [] as LandOutline[] }

// Walks once around the world at this latitude and tells where it is on land.
export function findLandSpans(latitude: number): LandSpan[] {
  const coasts: number[] = []

  for (const outline of readLand()) {
    const canCross =
      outline.southernmost <= latitude && outline.northernmost >= latitude

    if (canCross) {
      coasts.push(...findCoasts(outline.corners, latitude))
    }
  }

  const coastsFromWest = [...coasts].sort(function compare(first, second) {
    return first - second
  })

  return pairCoasts(coastsFromWest)
}

export function isOnLand({ longitude, latitude }: Corner): boolean {
  const spans = findLandSpans(latitude)

  return spans.some(function holdsPoint({ west, east }) {
    return west <= longitude && longitude <= east
  })
}

function findCoasts(corners: readonly Corner[], latitude: number): number[] {
  const coasts: number[] = []
  let from = corners.at(-1)

  for (const corner of corners) {
    if (from != null && isBetween(latitude, from, corner)) {
      const share =
        (latitude - from.latitude) / (corner.latitude - from.latitude)

      coasts.push(from.longitude + (corner.longitude - from.longitude) * share)
    }

    from = corner
  }

  return coasts
}

// A corner exactly on the line counts for one of its two edges only.
function isBetween(latitude: number, from: Corner, to: Corner): boolean {
  return from.latitude > latitude != to.latitude > latitude
}

// The first coast leads onto the land, the second one off it, and so on.
function pairCoasts(coasts: readonly number[]): LandSpan[] {
  const spans: LandSpan[] = []
  let west: number | null = null

  for (const coast of coasts) {
    if (west == null) {
      west = coast
    } else {
      spans.push({ west, east: coast })
      west = null
    }
  }

  return spans
}

// Unpacked at the first drawing, and then kept.
function readLand(): readonly LandOutline[] {
  if (land.outlines.length == 0) {
    land.outlines = PACKED_LAND.map(function unpackOutline(packed) {
      const corners = unpackCorners(packed)
      const latitudes = corners.map(function readLatitude(corner) {
        return corner.latitude
      })

      return {
        corners,
        northernmost: Math.max(...latitudes),
        southernmost: Math.min(...latitudes),
      }
    })
  }

  return land.outlines
}

function unpackCorners({ x, y, way }: (typeof PACKED_LAND)[number]): Corner[] {
  const corners = [placeCorner(x, y)]
  let column = x
  let row = y
  let isAcross = true

  for (const letter of way) {
    const steps = STEP_LETTERS.indexOf(letter) - NO_STEP

    if (isAcross) {
      column += steps
    } else {
      row += steps
      corners.push(placeCorner(column, row))
    }

    isAcross = isAcross == false
  }

  return corners
}

function placeCorner(column: number, row: number): Corner {
  return {
    longitude: column / STEPS_PER_DEGREE - 180,
    latitude: 90 - row / STEPS_PER_DEGREE,
  }
}
