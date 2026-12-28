export interface Place {
  latitude: number
  longitude: number
}

interface MetersAway {
  east: number
  north: number
}

const EARTH_RADIUS_METERS = 6_371_000
const METERS_PER_DEGREE = 111_320
const METERS_PER_KILOMETER = 1000
const METERS_PER_WALKED_MINUTE = 80
const HALF_TURN = 180
const FULL_TURN = 360
const DIRECTION_NAMES = [
  'north',
  'north-east',
  'east',
  'south-east',
  'south',
  'south-west',
  'west',
  'north-west',
]

// Along the ground, so it is right for the next street and for another country.
export function measureMeters(from: Place, to: Place): number {
  const fromLatitude = toRadians(from.latitude)
  const toLatitude = toRadians(to.latitude)
  const latitudeWay = toLatitude - fromLatitude
  const longitudeWay = toRadians(to.longitude - from.longitude)

  const share =
    Math.sin(latitudeWay / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeWay / 2) ** 2

  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(share))
}

// 0 is north and 90 is east: the way to set out on, to arrive the shortest way.
export function readDirection(from: Place, to: Place): number {
  const fromLatitude = toRadians(from.latitude)
  const toLatitude = toRadians(to.latitude)
  const longitudeWay = toRadians(to.longitude - from.longitude)

  const east = Math.sin(longitudeWay) * Math.cos(toLatitude)
  const north =
    Math.cos(fromLatitude) * Math.sin(toLatitude) -
    Math.sin(fromLatitude) * Math.cos(toLatitude) * Math.cos(longitudeWay)

  const degrees = (Math.atan2(east, north) * HALF_TURN) / Math.PI

  return (degrees + FULL_TURN) % FULL_TURN
}

export function nameDirection(degrees: number): string {
  const degreesPerName = FULL_TURN / DIRECTION_NAMES.length
  const nameIndex =
    Math.round(degrees / degreesPerName) % DIRECTION_NAMES.length

  return DIRECTION_NAMES[nameIndex] ?? 'north'
}

export function movePlace(place: Place, { east, north }: MetersAway): Place {
  const metersPerDegreeEast = readMetersPerDegreeEast(place)

  return {
    latitude: place.latitude + north / METERS_PER_DEGREE,
    longitude: place.longitude + east / metersPerDegreeEast,
  }
}

// Only for places in the same town, where the ground is as good as flat.
export function readMetersAway(from: Place, to: Place): MetersAway {
  const metersPerDegreeEast = readMetersPerDegreeEast(from)

  return {
    east: (to.longitude - from.longitude) * metersPerDegreeEast,
    north: (to.latitude - from.latitude) * METERS_PER_DEGREE,
  }
}

// On foot nobody walks through the houses, so the way follows the streets.
export function measureStreetMeters(from: Place, to: Place): number {
  const { east, north } = readMetersAway(from, to)

  return Math.abs(east) + Math.abs(north)
}

export function readWalkedMinutes(meters: number): number {
  return Math.round(meters / METERS_PER_WALKED_MINUTE)
}

export function writeDistance(meters: number): string {
  const wholeHundreds = Math.max(1, Math.round(meters / 100))

  if (wholeHundreds < 10) {
    return `${wholeHundreds * 100} m`
  }

  const kilometers = meters / METERS_PER_KILOMETER

  if (kilometers < 10) {
    return `${kilometers.toFixed(1)} km`
  }

  const wholeKilometers = Math.round(kilometers).toLocaleString('en-US')

  return `${wholeKilometers} km`
}

export function writePlace({ latitude, longitude }: Place): string {
  const northOrSouth = writeDegrees(latitude, { above: 'N', below: 'S' })
  const eastOrWest = writeDegrees(longitude, { above: 'E', below: 'W' })

  return `${northOrSouth}, ${eastOrWest}`
}

interface SidesOfZero {
  above: string
  below: string
}

function writeDegrees(degrees: number, { above, below }: SidesOfZero): string {
  const written = `${Math.abs(degrees).toFixed(3)}°`

  if (degrees < 0) {
    return `${written} ${below}`
  }

  return `${written} ${above}`
}

// The lines from pole to pole come closer together toward the poles.
function readMetersPerDegreeEast({ latitude }: Place): number {
  return METERS_PER_DEGREE * Math.cos(toRadians(latitude))
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / HALF_TURN
}
