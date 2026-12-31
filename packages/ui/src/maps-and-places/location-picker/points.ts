import { FULL_TURN_DEGREES } from '../../motion/angles'

export interface MapPoint {
  latitude: number
  longitude: number
}

interface Meters {
  east: number
  north: number
}

const METERS_PER_DEGREE = 111_320
const NORTHERNMOST = 85
const HALF_TURN = 180
const SHOWN_DIGITS = 5

// Closer than this it is the same front door, so the address isn't asked again.
const SAME_PLACE_METERS = 2

export function movePoint(point: MapPoint, { east, north }: Meters): MapPoint {
  const latitude = point.latitude + north / METERS_PER_DEGREE
  const metersPerDegreeEast = measureDegreeEast(point.latitude)
  const longitude = point.longitude + east / metersPerDegreeEast

  return {
    latitude: Math.max(-NORTHERNMOST, Math.min(latitude, NORTHERNMOST)),
    longitude: keepOnGlobe(longitude),
  }
}

export function measureMetersBetween(from: MapPoint, to: MapPoint): number {
  const north = (to.latitude - from.latitude) * METERS_PER_DEGREE
  const degreesEast = keepOnGlobe(to.longitude - from.longitude)
  const east = degreesEast * measureDegreeEast(from.latitude)

  return Math.hypot(north, east)
}

export function isSamePlace(from: MapPoint | null, to: MapPoint): boolean {
  if (from == null) {
    return false
  }

  return measureMetersBetween(from, to) < SAME_PLACE_METERS
}

// Shown when a place has no address, so there is still something to read out.
export function formatPoint({ latitude, longitude }: MapPoint): string {
  const shownLatitude = latitude.toFixed(SHOWN_DIGITS)
  const shownLongitude = longitude.toFixed(SHOWN_DIGITS)

  return `${shownLatitude}, ${shownLongitude}`
}

// The lines from pole to pole come closer together toward the poles.
function measureDegreeEast(latitude: number): number {
  const angle = (latitude * Math.PI) / HALF_TURN

  return METERS_PER_DEGREE * Math.cos(angle)
}

// East of 180 degrees the map goes on in the west.
function keepOnGlobe(longitude: number): number {
  if (longitude > HALF_TURN) {
    return longitude - FULL_TURN_DEGREES
  }

  if (longitude < -HALF_TURN) {
    return longitude + FULL_TURN_DEGREES
  }

  return longitude
}
