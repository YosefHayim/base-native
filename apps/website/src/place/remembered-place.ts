import type { Place } from './geography'

export interface RememberedPlace extends Place {
  // How far off it can be, so a circle around it can say so.
  withinMeters: number
  // Milliseconds since 1970, as Date.now() counts them.
  savedAt: number
}

interface FoundPlace extends Place {
  accuracy: number
}

const DAYS_REMEMBERED = 30
const MILLISECONDS_PER_DAY = 86_400_000
const STREET_BLOCK_METERS = 100
// Farther off than this, it is only the right part of the country.
const ROUGH_METERS = 2000

// A thousandth of a degree is about 100 m: near enough for distances, and too
// far for a front door.
export function roundToStreetBlock(
  { latitude, longitude, accuracy }: FoundPlace,
  savedAt: number,
): RememberedPlace {
  const blocksOff = Math.max(1, Math.ceil(accuracy / STREET_BLOCK_METERS))

  return {
    latitude: Number(latitude.toFixed(3)),
    longitude: Number(longitude.toFixed(3)),
    withinMeters: blocksOff * STREET_BLOCK_METERS,
    savedAt,
  }
}

export function isRoughPlace({ withinMeters }: RememberedPlace): boolean {
  return withinMeters > ROUGH_METERS
}

// The note of the browser is only text, and anybody can change it.
export function readPlaceNote(
  note: string | null,
  now: number,
): RememberedPlace | null {
  const place = parsePlace(note)

  if (place == null) {
    return null
  }

  const age = now - place.savedAt
  const isRecent = age >= 0 && age < DAYS_REMEMBERED * MILLISECONDS_PER_DAY

  if (isRecent) {
    return place
  }

  return null
}

function parsePlace(note: string | null): RememberedPlace | null {
  if (note == null) {
    return null
  }

  try {
    const parsedNote: unknown = JSON.parse(note)

    if (isPlace(parsedNote)) {
      return parsedNote
    }
  } catch {
    return null
  }

  return null
}

function isPlace(parsedNote: unknown): parsedNote is RememberedPlace {
  if (typeof parsedNote != 'object' || parsedNote == null) {
    return false
  }

  const { latitude, longitude, withinMeters, savedAt } = {
    latitude: null,
    longitude: null,
    withinMeters: null,
    savedAt: null,
    ...parsedNote,
  }

  return (
    isWithin(latitude, 90) &&
    isWithin(longitude, 180) &&
    Number.isFinite(withinMeters) &&
    Number.isFinite(savedAt)
  )
}

function isWithin(degrees: unknown, most: number): boolean {
  return typeof degrees == 'number' && Math.abs(degrees) <= most
}
