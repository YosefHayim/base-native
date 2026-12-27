export interface RunPoint {
  latitude: number
  longitude: number
  // Since the start of the run.
  seconds: number
}

export interface RunPlace {
  x: number
  y: number
  seconds: number
}

interface MeasuredPlace extends RunPlace {
  meters: number
}

export interface RunSplit {
  // The first is 1.
  number: number
  meters: number
  seconds: number
  // The time a whole kilometre, or mile, would take at this speed.
  pace: number
  // From 0, the slowest of the run, to 1, the fastest.
  speed: number
  places: readonly RunPlace[]
}

export interface Run {
  meters: number
  seconds: number
  pace: number
  splits: readonly RunSplit[]
  places: readonly RunPlace[]
}

interface RunMeasure {
  points: readonly RunPoint[]
  metersPerSplit: number
  width: number
  height: number
  margin: number
}

interface MapBox {
  west: number
  north: number
  scale: number
  start: number
  top: number
}

const METERS_PER_DEGREE = 111_320
// A last piece this short is only the watch being stopped a step late.
const SHORTEST_SPLIT_METERS = 20
const EMPTY_RUN: Run = {
  meters: 0,
  seconds: 0,
  pace: 0,
  splits: [],
  places: [],
}

export function measureRun(measure: RunMeasure): Run {
  const places = placePoints(measure)
  const first = places.at(0)
  const last = places.at(-1)

  if (first == null || last == null || last.meters == 0) {
    return EMPTY_RUN
  }

  const seconds = last.seconds - first.seconds

  return {
    meters: last.meters,
    seconds,
    pace: (seconds / last.meters) * measure.metersPerSplit,
    splits: cutSplits(places, measure.metersPerSplit),
    places,
  }
}

// The route keeps its true shape: north is up and nothing is stretched.
function placePoints({
  points,
  width,
  height,
  margin,
}: RunMeasure): MeasuredPlace[] {
  const [firstPoint] = points

  if (firstPoint == null) {
    return []
  }

  // Degrees of longitude get shorter towards the poles.
  const radians = (firstPoint.latitude * Math.PI) / 180
  const metersPerLongitude = METERS_PER_DEGREE * Math.cos(radians)

  const spots = points.map(function readMeters(point) {
    return {
      east: point.longitude * metersPerLongitude,
      north: point.latitude * METERS_PER_DEGREE,
      seconds: point.seconds,
    }
  })

  const box = fitBox({ spots, width, height, margin })
  const places: MeasuredPlace[] = []
  let meters = 0

  for (const [index, spot] of spots.entries()) {
    const previous = spots[index - 1]

    if (previous != null) {
      meters += Math.hypot(
        spot.east - previous.east,
        spot.north - previous.north,
      )
    }

    places.push({
      x: box.start + (spot.east - box.west) * box.scale,
      y: box.top + (box.north - spot.north) * box.scale,
      seconds: spot.seconds,
      meters,
    })
  }

  return places
}

interface RunSpot {
  east: number
  north: number
}

interface SpotsToFit {
  spots: readonly RunSpot[]
  width: number
  height: number
  margin: number
}

function fitBox({ spots, width, height, margin }: SpotsToFit): MapBox {
  let west = Number.POSITIVE_INFINITY
  let east = Number.NEGATIVE_INFINITY
  let south = Number.POSITIVE_INFINITY
  let north = Number.NEGATIVE_INFINITY

  for (const spot of spots) {
    west = Math.min(west, spot.east)
    east = Math.max(east, spot.east)
    south = Math.min(south, spot.north)
    north = Math.max(north, spot.north)
  }

  const metersWide = Math.max(east - west, 1)
  const metersHigh = Math.max(north - south, 1)
  const scale = Math.min(
    (width - margin * 2) / metersWide,
    (height - margin * 2) / metersHigh,
  )

  return {
    west,
    north,
    scale,
    start: (width - metersWide * scale) / 2,
    top: (height - metersHigh * scale) / 2,
  }
}

function cutSplits(
  places: readonly MeasuredPlace[],
  metersPerSplit: number,
): RunSplit[] {
  const totalMeters = places.at(-1)?.meters ?? 0
  const splitCount = Math.ceil(totalMeters / metersPerSplit)
  const splits: Omit<RunSplit, 'speed'>[] = []

  for (const index of Array.from({ length: splitCount }).keys()) {
    const from = index * metersPerSplit
    const to = Math.min(from + metersPerSplit, totalMeters)

    if (to - from < SHORTEST_SPLIT_METERS && index > 0) {
      continue
    }

    const splitPlaces = cutPlaces({ places, from, to })
    const startsAt = splitPlaces.at(0)?.seconds ?? 0
    const endsAt = splitPlaces.at(-1)?.seconds ?? 0
    const seconds = endsAt - startsAt

    splits.push({
      number: index + 1,
      meters: to - from,
      seconds,
      pace: (seconds / (to - from)) * metersPerSplit,
      places: splitPlaces,
    })
  }

  const paces = splits.map(function readPace(split) {
    return split.pace
  })
  const fastest = Math.min(...paces)
  const slowest = Math.max(...paces)

  return splits.map(function addSpeed(split) {
    // At an even pace nobody is slow, so every part counts as the fastest.
    if (slowest == fastest) {
      return { ...split, speed: 1 }
    }

    return { ...split, speed: (slowest - split.pace) / (slowest - fastest) }
  })
}

interface PlacesCut {
  places: readonly MeasuredPlace[]
  from: number
  to: number
}

function cutPlaces({ places, from, to }: PlacesCut): MeasuredPlace[] {
  const placesBetween = places.filter(function isBetween(place) {
    return place.meters > from && place.meters < to
  })

  return [
    placeAtMeters(places, from),
    ...placesBetween,
    placeAtMeters(places, to),
  ]
}

// A kilometre ends between two points of the watch, so its end is worked out.
function placeAtMeters(
  places: readonly MeasuredPlace[],
  meters: number,
): MeasuredPlace {
  const nextIndex = places.findIndex(function isFarEnough(place) {
    return place.meters >= meters
  })
  const next = places[nextIndex] ?? places.at(-1)
  const previous = places[nextIndex - 1] ?? next

  if (next == null || previous == null) {
    return { x: 0, y: 0, seconds: 0, meters }
  }

  const share =
    (meters - previous.meters) / Math.max(next.meters - previous.meters, 0.001)

  return { ...mixPlaces(previous, next, Math.min(share, 1)), meters }
}

// The part of a route that was already run at a moment. So a replay is quick
// where the runner was quick.
export function cutAtSeconds(
  places: readonly RunPlace[],
  seconds: number,
): RunPlace[] {
  const placesRun = places.filter(function isRun(place) {
    return place.seconds <= seconds
  })
  const lastRun = placesRun.at(-1)
  const next = places[placesRun.length]

  if (lastRun == null || next == null) {
    return placesRun
  }

  const share = (seconds - lastRun.seconds) / (next.seconds - lastRun.seconds)

  return [...placesRun, mixPlaces(lastRun, next, share)]
}

function mixPlaces(from: RunPlace, to: RunPlace, share: number): RunPlace {
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    seconds: from.seconds + (to.seconds - from.seconds) * share,
  }
}

export function drawLine(places: readonly RunPlace[]): string {
  if (places.length < 2) {
    return ''
  }

  const spots = places.map(function writePlace(place) {
    return `${place.x.toFixed(1)} ${place.y.toFixed(1)}`
  })

  return `M${spots.join('L')}`
}

// 0 stands for the whole run. Fingers slide over the bars, and beside them the
// first or the last one stays chosen.
export function readSplitUnderFinger(
  share: number,
  splitCount: number,
): number {
  const place = Math.floor(share * splitCount) + 1

  return Math.min(Math.max(place, 1), splitCount)
}

export function formatClock(seconds: number): string {
  const wholeSeconds = Math.round(seconds)
  const hours = Math.floor(wholeSeconds / 3600)
  const minutes = Math.floor((wholeSeconds % 3600) / 60)
  const restSeconds = String(wholeSeconds % 60).padStart(2, '0')

  if (hours == 0) {
    return `${minutes}:${restSeconds}`
  }

  return `${hours}:${String(minutes).padStart(2, '0')}:${restSeconds}`
}
