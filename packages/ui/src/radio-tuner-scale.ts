export interface TunerScale {
  min: number
  max: number
  step: number
}

export interface TunerStation {
  id: string
  label: string
  position: number
  description?: string
}

interface MarkWindow {
  position: number
  scale: TunerScale
  marksAside: number
}

interface StationWalk {
  stations: readonly TunerStation[]
  position: number
  stops: number
}

interface KeyChoice {
  key: string
  pageStops: number
  isRightToLeft: boolean
}

// A station is heard this many fine lines away, or less when another is near.
const FARTHEST_REACH_STEPS = 9
const TUNED_SIGNAL = 0.8
// Past an end the strip gives only this share of the pull.
const RESISTANCE = 0.25
const MOST_STRETCH_STEPS = 5

export function findNearestStation(
  position: number,
  stations: readonly TunerStation[],
): TunerStation | null {
  let nearest: TunerStation | null = null
  let shortestWay = Number.POSITIVE_INFINITY

  for (const station of stations) {
    const way = Math.abs(station.position - position)

    if (way < shortestWay) {
      nearest = station
      shortestWay = way
    }
  }

  return nearest
}

// Two neighbours never reach over the middle between them.
export function readReach(
  station: TunerStation,
  stations: readonly TunerStation[],
  step: number,
): number {
  let reach = FARTHEST_REACH_STEPS * step

  for (const neighbour of stations) {
    const gap = Math.abs(neighbour.position - station.position)

    if (gap > 0) {
      reach = Math.min(reach, gap / 2)
    }
  }

  return reach
}

// How clearly the nearest station is heard: 0 is noise, 1 is exactly on it.
export function readSignal(
  position: number,
  stations: readonly TunerStation[],
  step: number,
): number {
  const station = findNearestStation(position, stations)

  if (station == null) {
    return 0
  }

  const away = Math.abs(position - station.position)
  const reach = readReach(station, stations, step)

  return Math.max(1 - away / reach, 0)
}

export function findTunedStation(
  position: number,
  stations: readonly TunerStation[],
  step: number,
): TunerStation | null {
  if (readSignal(position, stations, step) < TUNED_SIGNAL) {
    return null
  }

  return findNearestStation(position, stations)
}

// Near a station the strip holds back, so the finger feels it. At the end of its
// reach the strip is exactly under the finger again.
export function pullToStation(
  position: number,
  stations: readonly TunerStation[],
  step: number,
): number {
  const station = findNearestStation(position, stations)

  if (station == null) {
    return position
  }

  const away = position - station.position
  const reach = readReach(station, stations, step)
  const share = Math.abs(away) / reach

  if (share >= 1) {
    return position
  }

  return station.position + away * share
}

// Lines count from zero, so the long ones stand on round numbers. An end that is
// not on a line is out of reach.
export function settleOnStep(position: number, scale: TunerScale): number {
  const nearestLine = Math.round(position / scale.step)
  const firstLine = Math.ceil(cleanNumber(scale.min / scale.step))
  const lastLine = Math.floor(cleanNumber(scale.max / scale.step))
  const line = Math.min(Math.max(nearestLine, firstLine), lastLine)

  return readLineValue(line, scale.step)
}

export function resistAtEnds(position: number, scale: TunerScale): number {
  const inside = Math.min(Math.max(position, scale.min), scale.max)
  const beyond = (position - inside) * RESISTANCE
  const mostStretch = MOST_STRETCH_STEPS * scale.step
  const stretch = Math.min(Math.max(beyond, -mostStretch), mostStretch)

  return inside + stretch
}

export function listNearLines({
  position,
  scale,
  marksAside,
}: MarkWindow): number[] {
  const middleLine = Math.round(position / scale.step)
  const firstOnScale = Math.ceil(cleanNumber(scale.min / scale.step))
  const lastOnScale = Math.floor(cleanNumber(scale.max / scale.step))
  const firstLine = Math.max(middleLine - marksAside, firstOnScale)
  const lastLine = Math.min(middleLine + marksAside, lastOnScale)
  const lineCount = Math.max(lastLine - firstLine + 1, 0)

  return Array.from({ length: lineCount }, function countUp(_, offset) {
    return firstLine + offset
  })
}

export function readLineValue(line: number, step: number): number {
  return cleanNumber(line * step)
}

// How many stops a key goes up the scale. Home and End go as far as there is.
export function readKeyStops({
  key,
  pageStops,
  isRightToLeft,
}: KeyChoice): number | null {
  let stopsToTheRight = 1

  if (isRightToLeft) {
    stopsToTheRight = -1
  }

  switch (key) {
    case 'ArrowUp':
      return 1

    case 'ArrowDown':
      return -1

    case 'ArrowRight':
      return stopsToTheRight

    case 'ArrowLeft':
      return -stopsToTheRight

    case 'PageUp':
      return pageStops

    case 'PageDown':
      return -pageStops

    case 'Home':
      return Number.NEGATIVE_INFINITY

    case 'End':
      return Number.POSITIVE_INFINITY

    default:
      return null
  }
}

// Between two stations one stop goes to the next one on that side.
export function walkStations({
  stations,
  position,
  stops,
}: StationWalk): TunerStation | null {
  const onThatSide = stations.filter(function isOnThatSide(station) {
    if (stops > 0) {
      return station.position > position
    }

    return station.position < position
  })

  const nearestFirst = onThatSide.sort(function compareWay(one, other) {
    const wayToOne = Math.abs(one.position - position)
    const wayToOther = Math.abs(other.position - position)

    return wayToOne - wayToOther
  })

  const lastPlace = nearestFirst.length - 1
  const place = Math.min(Math.abs(stops) - 1, lastPlace)

  return nearestFirst[place] ?? null
}

// 0.1 * 3 must read as 0.3.
function cleanNumber(position: number): number {
  return Number(position.toFixed(6))
}
