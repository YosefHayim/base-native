import { describeRangeScale, type RangeScale } from '../chart/range'
import { type PlotSize, readAmountY } from '../chart/scale'

export interface LivePoint {
  // Milliseconds, such as Date.now(). Every point is later than the one before.
  time: number
  // Null is a moment without a value, so the line has a gap there.
  value: number | null
}

export interface MeasuredPoint {
  time: number
  value: number
}

// How time becomes a place on the screen.
export interface LiveRuler {
  plotWidth: number
  // How much time fits in the plot.
  span: number
  // A longer time without a value is a gap.
  gapAfter: number
}

// The line is drawn in pieces. A finished piece never changes, so only the last
// one is drawn again when a value arrives.
export interface LiveTile {
  tileIndex: number
  startTime: number
  endTime: number
}

export interface LiveGap {
  startTime: number
  endTime: number
}

interface AmountRange {
  lowest: number
  highest: number
}

interface TileDrawing {
  points: readonly LivePoint[]
  tile: LiveTile
  ruler: LiveRuler
  size: PlotSize
}

interface TilePaths {
  line: string
  area: string
}

interface WindowRequest {
  points: readonly LivePoint[]
  startTime: number
  endTime: number
}

// Whole points, so two pieces meet without a seam.
export const TILE_WIDTH = 96

// Another start after so many pieces keeps the places on the screen exact.
const TILES_PER_ORIGIN = 1000

const MOST_POINTS_PER_COLUMN = 4
const SCALE_ROOM_KEPT = 0.4
const NUMBER_HOLDS_MILLISECONDS = 500
const LONGEST_FLOW_MILLISECONDS = 2000
const CATCH_UP_MILLISECONDS = 420

const GAPS_PER_WINDOW = 20
const VALUES_TO_LEARN_FROM = 20

// Without a rule from the app: a twentieth of the window, or longer when the
// values come slower than that.
export function readUsualGap(points: readonly LivePoint[], span: number) {
  const latestPoints = points.slice(-VALUES_TO_LEARN_FROM)
  const pauses: number[] = []
  let timeBefore: number | null = null

  for (const { time } of latestPoints) {
    if (timeBefore != null) {
      pauses.push(time - timeBefore)
    }

    timeBefore = time
  }

  pauses.sort(function compareLengths(first, second) {
    return first - second
  })

  const usualPause = pauses[Math.floor(pauses.length / 2)]
  const shortestGap = span / GAPS_PER_WINDOW

  if (usualPause == null || usualPause <= 0) {
    return shortestGap
  }

  // Doubled from a fixed length, so values that come a little early or late do
  // not change it.
  const doublings = Math.ceil(Math.log2(usualPause * 3))

  return Math.max(shortestGap, 2 ** doublings)
}

// The first point that is not before this time.
export function findPointIndex(points: readonly LivePoint[], time: number) {
  let first = 0
  let end = points.length

  while (first < end) {
    const middle = Math.floor((first + end) / 2)
    const middlePoint = points[middle]

    if (middlePoint != null && middlePoint.time < time) {
      first = middle + 1
    } else {
      end = middle
    }
  }

  return first
}

export function findNearestPoint(
  points: readonly LivePoint[],
  time: number,
): LivePoint | null {
  const nextIndex = findPointIndex(points, time)
  const nextPoint = points[nextIndex]
  const pointBefore = points[nextIndex - 1]

  if (nextPoint == null || pointBefore == null) {
    return nextPoint ?? pointBefore ?? null
  }

  if (time - pointBefore.time <= nextPoint.time - time) {
    return pointBefore
  }

  return nextPoint
}

// The value at a moment, or null when the connection was gone then.
export function readValueAt(
  points: readonly LivePoint[],
  time: number,
  { gapAfter }: Pick<LiveRuler, 'gapAfter'>,
): MeasuredPoint | null {
  const nextIndex = findPointIndex(points, time)
  const nextPoint = points[nextIndex]
  const pointBefore = points[nextIndex - 1]
  const nearestPoint = findNearestPoint(points, time)

  if (nearestPoint == null || nearestPoint.value == null) {
    return null
  }

  const isInsideGap =
    nextPoint != null &&
    pointBefore != null &&
    nextPoint.time != time &&
    nextPoint.time - pointBefore.time > gapAfter

  if (isInsideGap || Math.abs(nearestPoint.time - time) > gapAfter) {
    return null
  }

  return { time: nearestPoint.time, value: nearestPoint.value }
}

export function readMillisecondsPerPoint({ span, plotWidth }: LiveRuler) {
  return span / plotWidth
}

function readTileMilliseconds(ruler: LiveRuler) {
  return readMillisecondsPerPoint(ruler) * TILE_WIDTH
}

export function readOriginTile(time: number, ruler: LiveRuler): number {
  const tileIndex = Math.floor(time / readTileMilliseconds(ruler))

  return Math.floor(tileIndex / TILES_PER_ORIGIN) * TILES_PER_ORIGIN
}

// Where a moment lies on the long strip that slides through the plot.
export function readStripPlace(
  time: number,
  originTile: number,
  ruler: LiveRuler,
): number {
  const millisecondsFromOrigin = time - originTile * readTileMilliseconds(ruler)

  return millisecondsFromOrigin / readMillisecondsPerPoint(ruler)
}

export function listTiles(
  startTime: number,
  endTime: number,
  ruler: LiveRuler,
): LiveTile[] {
  const tileMilliseconds = readTileMilliseconds(ruler)
  const firstTile = Math.floor(startTime / tileMilliseconds)
  const lastTile = Math.floor(endTime / tileMilliseconds)
  const places = Array.from({ length: lastTile - firstTile + 1 }).keys()

  return Array.from(places, function describeTile(place) {
    const tileIndex = firstTile + place

    return {
      tileIndex,
      startTime: tileIndex * tileMilliseconds,
      endTime: (tileIndex + 1) * tileMilliseconds,
    }
  })
}

// With one point on each side, because the line runs on into the next piece.
export function listTilePoints(
  points: readonly LivePoint[],
  tile: LiveTile,
): readonly LivePoint[] {
  const firstIndex = findPointIndex(points, tile.startTime)
  const endIndex = findPointIndex(points, tile.endTime)

  return points.slice(Math.max(0, firstIndex - 1), endIndex + 1)
}

// The same name means the same line, so the piece need not be drawn again.
export function nameTilePoints(points: readonly LivePoint[]): string {
  const firstPoint = points.at(0)
  const lastPoint = points.at(-1)

  return `${points.length} ${firstPoint?.time} ${lastPoint?.time}`
}

// Every stretch of the line without a gap in it.
export function splitAtGaps(
  points: readonly LivePoint[],
  gapAfter: number,
): MeasuredPoint[][] {
  const stretches: MeasuredPoint[][] = []
  let stretch: MeasuredPoint[] = []

  for (const { time, value } of points) {
    const lastPoint = stretch.at(-1)
    const isTooLate = lastPoint != null && time - lastPoint.time > gapAfter

    if (lastPoint != null && (value == null || isTooLate)) {
      stretches.push(stretch)
      stretch = []
    }

    if (value != null) {
      stretch.push({ time, value })
    }
  }

  if (stretch.length > 0) {
    stretches.push(stretch)
  }

  return stretches
}

export function listGaps(
  points: readonly LivePoint[],
  gapAfter: number,
): LiveGap[] {
  const gaps: LiveGap[] = []
  let lastTime: number | null = null
  let hasMissingValue = false

  for (const { time, value } of points) {
    if (value == null) {
      hasMissingValue = true
    } else {
      const isTooLate = lastTime != null && time - lastTime > gapAfter

      if (lastTime != null && (hasMissingValue || isTooLate)) {
        gaps.push({ startTime: lastTime, endTime: time })
      }

      lastTime = time
      hasMissingValue = false
    }
  }

  return gaps
}

// More points than the screen has columns look like the first, lowest, highest
// and last of every column. The columns lie on the clock, not on the window, so
// the line stands still while it slides.
export function thinOut(
  stretch: readonly MeasuredPoint[],
  columnMilliseconds: number,
): MeasuredPoint[] {
  const keptPoints: MeasuredPoint[] = []
  let column: MeasuredPoint[] = []
  let columnNumber: number | null = null

  for (const point of stretch) {
    const nextNumber = Math.floor(point.time / columnMilliseconds)

    if (nextNumber != columnNumber) {
      keptPoints.push(...pickColumnPoints(column))
      column = []
      columnNumber = nextNumber
    }

    column.push(point)
  }

  keptPoints.push(...pickColumnPoints(column))

  return keptPoints
}

function pickColumnPoints(column: readonly MeasuredPoint[]) {
  const [firstPoint] = column

  if (firstPoint == null || column.length <= MOST_POINTS_PER_COLUMN) {
    return column
  }

  const lastPoint = column.at(-1)
  let lowestPoint = firstPoint
  let highestPoint = firstPoint

  for (const point of column) {
    if (point.value < lowestPoint.value) {
      lowestPoint = point
    }

    if (point.value > highestPoint.value) {
      highestPoint = point
    }
  }

  return column.filter(function isKept(point) {
    return (
      point == firstPoint ||
      point == lowestPoint ||
      point == highestPoint ||
      point == lastPoint
    )
  })
}

export function writeTilePaths({
  points,
  tile,
  ruler,
  size,
}: TileDrawing): TilePaths {
  const columnMilliseconds = readMillisecondsPerPoint(ruler)
  const lines: string[] = []
  const areas: string[] = []

  function placeAcross(time: number) {
    return roundPlace((time - tile.startTime) / columnMilliseconds)
  }

  for (const stretch of splitAtGaps(points, ruler.gapAfter)) {
    const shownPoints = thinOut(stretch, columnMilliseconds)

    const places = shownPoints.map(function writePlace({ time, value }) {
      return `${placeAcross(time)} ${roundPlace(readAmountY(value, size))}`
    })

    const [firstPoint] = shownPoints
    const lastPoint = shownPoints.at(-1)

    if (firstPoint != null && lastPoint != null) {
      // A single value is a line without a length, which shows as a dot.
      const line = `M ${places[0]} L ${places.join(' L ')}`
      const lastX = placeAcross(lastPoint.time)
      const firstX = placeAcross(firstPoint.time)

      lines.push(line)
      areas.push(
        `${line} L ${lastX} ${size.height} L ${firstX} ${size.height} Z`,
      )
    }
  }

  return { line: lines.join(' '), area: areas.join(' ') }
}

function roundPlace(place: number): number {
  return Math.round(place * 100) / 100
}

// Null when nothing was measured in that time.
export function readAmountRange({
  points,
  startTime,
  endTime,
}: WindowRequest): AmountRange | null {
  const firstIndex = findPointIndex(points, startTime)
  let lowest = Number.POSITIVE_INFINITY
  let highest = Number.NEGATIVE_INFINITY

  for (const { time, value } of points.slice(firstIndex)) {
    if (time > endTime) {
      break
    }

    if (value != null) {
      lowest = Math.min(lowest, value)
      highest = Math.max(highest, value)
    }
  }

  if (lowest > highest) {
    return null
  }

  return { lowest, highest }
}

// The scale stays as long as the line fits and uses enough of the room.
// Otherwise it would move with every new value.
export function keepCalmScale(
  scale: RangeScale | null,
  range: AmountRange,
): RangeScale {
  if (scale == null) {
    return describeRangeScale(range)
  }

  const fits = range.lowest >= scale.floor && range.highest <= scale.peak
  const usedRoom = range.highest - range.lowest
  const isRoomUsed = usedRoom >= (scale.peak - scale.floor) * SCALE_ROOM_KEPT

  if (fits && isRoomUsed) {
    return scale
  }

  const nextScale = describeRangeScale(range)

  // A flat line would ask for the same scale again and again.
  if (nextScale.floor == scale.floor && nextScale.peak == scale.peak) {
    return scale
  }

  return nextScale
}

// The strip slides as long as the time between two values, so it never stops.
export function readSlideMilliseconds(step: number, span: number): number {
  if (step > span || step <= 0) {
    return 0
  }

  if (step > LONGEST_FLOW_MILLISECONDS) {
    return CATCH_UP_MILLISECONDS
  }

  return step
}

// With many values a second nobody can read the number, so it changes at most
// twice a second: to the first value of every half second.
export function pickReadableValue(
  points: readonly LivePoint[],
): MeasuredPoint | null {
  let readable: MeasuredPoint | null = null
  let pointIndex = points.length - 1
  let halfSecond: number | null = null

  while (pointIndex >= 0) {
    const point = points[pointIndex]

    if (point?.value != null) {
      const pointHalfSecond = Math.floor(point.time / NUMBER_HOLDS_MILLISECONDS)

      if (halfSecond != null && pointHalfSecond != halfSecond) {
        return readable
      }

      halfSecond = pointHalfSecond
      readable = { time: point.time, value: point.value }
    }

    pointIndex -= 1
  }

  return readable
}

// How many values wait while the chart stands still.
export function countLaterPoints(points: readonly LivePoint[], time: number) {
  return points.length - findPointIndex(points, time + 1)
}
