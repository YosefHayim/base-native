export type Point = readonly [across: number, down: number]

// 1 is seen at every size, 2 from 32 points on, 3 only on large pictures.
export type Detail = 1 | 2 | 3

export interface PenLine {
  points: readonly Point[]
  // At the place where the pen presses hardest.
  thickness: number
  detail: Detail
  // Where along the line the pen presses hardest, from 0 to 1.
  pressure?: number
  from?: number
  to?: number
}

interface StrandsBetween {
  first: readonly Point[]
  last: readonly Point[]
  count: number
  thickness: number
  // How much later the shortest strand begins, from 0 to 1.
  shortening?: number
  // Another number places the strands unevenly in another way.
  pattern?: number
}

const FEWEST_STATIONS = 5
const THINNEST_SHARE = 0.1
const USUAL_SHORTENING = 0.16

// A line that swells and thins: a filled shape around the points, sharp at
// both ends, as a pointed pen leaves it.
export function drawPenLine(line: PenLine, boldness = 1): string {
  const { from = 0, to = 1, pressure = 0.5 } = line
  const leftSide: Point[] = []
  const rightSide: Point[] = []
  const stationCount = Math.max(FEWEST_STATIONS, line.points.length * 2)

  for (const station of new Array(stationCount).keys()) {
    const lineShare = station / (stationCount - 1)
    const place = from + (to - from) * lineShare
    const here = readPlaceOnCurve(line.points, place)
    const before = readPlaceOnCurve(line.points, Math.max(0, place - 0.02))
    const after = readPlaceOnCurve(line.points, Math.min(1, place + 0.02))

    const runAcross = after[0] - before[0]
    const runDown = after[1] - before[1]
    const runLength = Math.max(0.001, Math.hypot(runAcross, runDown))

    const press = readPress(lineShare, pressure)
    const halfThickness = (line.thickness * boldness * press) / 2
    const sideAcross = (-runDown / runLength) * halfThickness
    const sideDown = (runAcross / runLength) * halfThickness

    leftSide.push([here[0] + sideAcross, here[1] + sideDown])
    rightSide.push([here[0] - sideAcross, here[1] - sideDown])
  }

  return drawThroughMiddles([...leftSide, ...rightSide.reverse()])
}

export function drawPenLines(
  lines: readonly PenLine[],
  detail: Detail,
  boldness = 1,
): string {
  const seenLines = lines.filter(function isSeenHere(line) {
    return line.detail <= detail
  })

  const shapes = seenLines.map(function drawLine(line) {
    return drawPenLine(line, boldness)
  })

  return shapes.join('')
}

// A closed, soft shape through the points. The same point twice is a corner.
export function drawShape(points: readonly Point[]): string {
  const curves: string[] = []

  for (const [place, point] of points.entries()) {
    const next = readAround(points, place + 1)
    const before = readAround(points, place - 1)
    const afterNext = readAround(points, place + 2)

    if (isSamePlace(point, next)) {
      continue
    }

    let leavesTo: Point = [
      point[0] + (next[0] - before[0]) / 6,
      point[1] + (next[1] - before[1]) / 6,
    ]

    let arrivesFrom: Point = [
      next[0] - (afterNext[0] - point[0]) / 6,
      next[1] - (afterNext[1] - point[1]) / 6,
    ]

    // A corner is sharp: the curve leaves it without looking back.
    if (isSamePlace(point, before)) {
      leavesTo = readMiddle(point, readMiddle(point, arrivesFrom))
    }

    if (isSamePlace(next, afterNext)) {
      arrivesFrom = readMiddle(next, readMiddle(next, leavesTo))
    }

    curves.push(`C${write(leavesTo)} ${write(arrivesFrom)} ${write(next)}`)
  }

  return `M${write(readAround(points, 0))}${curves.join('')}Z`
}

function isSamePlace(first: Point, second: Point): boolean {
  return first[0] == second[0] && first[1] == second[1]
}

export function drawCircle(center: Point, radius: number): string {
  const start: Point = [center[0] - radius, center[1]]
  const size = `${radius} ${radius} 0 1 1`

  return `M${write(start)}a${size} ${radius * 2} 0a${size} ${-radius * 2} 0Z`
}

// Many strands that flow from one guide line to another, none quite alike.
export function combStrands({
  first,
  last,
  count,
  thickness,
  shortening = USUAL_SHORTENING,
  pattern = 0,
}: StrandsBetween): PenLine[] {
  const strands: PenLine[] = []

  for (const place of new Array(count).keys()) {
    const unevenness = Math.sin(place * 12.9 + count + pattern)
    const share = (place + 0.5 + unevenness * 0.28) / count

    const points = first.map(function mixGuides(point, pointNumber): Point {
      const other = readAround(last, pointNumber)

      return [
        point[0] + (other[0] - point[0]) * share,
        point[1] + (other[1] - point[1]) * share,
      ]
    })

    strands.push({
      points,
      thickness: thickness * (0.85 + unevenness * 0.4),
      detail: pickStrandDetail(place),
      pressure: 0.4 + unevenness * 0.15,
      from: Math.abs(unevenness) * shortening,
      to: 1 - Math.abs(Math.cos(place * 7.3 + pattern)) * 0.2,
    })
  }

  return strands
}

interface StrandsThrough {
  guides: readonly (readonly Point[])[]
  countBetween: number
  thickness: number
  shortening?: number
}

// The same past several guide lines, so strands follow a curved hairline.
export function combThrough({
  guides,
  countBetween,
  thickness,
  shortening = USUAL_SHORTENING,
}: StrandsThrough): PenLine[] {
  const strands: PenLine[] = []

  for (const [place, guide] of guides.entries()) {
    const nextGuide = guides[place + 1]

    if (nextGuide == null) {
      break
    }

    const strandsHere = combStrands({
      first: guide,
      last: nextGuide,
      count: countBetween,
      thickness: thickness * (1 + Math.sin(place * 2.1) * 0.15),
      shortening,
      pattern: place * 1.7,
    })

    strands.push(...strandsHere)
  }

  return strands
}

function pickStrandDetail(place: number): Detail {
  if (place % 4 == 1) {
    return 1
  }

  if (place % 2 == 1) {
    return 2
  }

  return 3
}

function readPress(lineShare: number, pressure: number): number {
  let shareToMiddle = (lineShare / pressure) * 0.5

  if (lineShare > pressure) {
    shareToMiddle = 0.5 + ((lineShare - pressure) / (1 - pressure)) * 0.5
  }

  const swell = Math.max(0, Math.sin(Math.PI * shareToMiddle)) ** 0.8

  return THINNEST_SHARE + (1 - THINNEST_SHARE) * swell
}

function readPlaceOnCurve(points: readonly Point[], share: number): Point {
  const place = share * (points.length - 1)
  const pointNumber = Math.min(Math.floor(place), points.length - 2)
  const step = place - pointNumber

  const start = readWithin(points, pointNumber)
  const end = readWithin(points, pointNumber + 1)
  const before = readWithin(points, pointNumber - 1)
  const after = readWithin(points, pointNumber + 2)

  return [
    mixCurve([before[0], start[0], end[0], after[0]], step),
    mixCurve([before[1], start[1], end[1], after[1]], step),
  ]
}

// The usual smooth curve through four numbers (Catmull-Rom).
function mixCurve(
  [before, start, end, after]: readonly [number, number, number, number],
  step: number,
): number {
  const slope = end - before
  const bend = 2 * before - 5 * start + 4 * end - after
  const twist = 3 * start - before - 3 * end + after

  return 0.5 * (2 * start + slope * step + bend * step ** 2 + twist * step ** 3)
}

function drawThroughMiddles(points: readonly Point[]): string {
  const curves: string[] = []

  for (const [place, point] of points.entries()) {
    const next = readAround(points, place + 1)

    curves.push(`Q${write(point)} ${write(readMiddle(point, next))}`)
  }

  const start = readMiddle(readAround(points, -1), readAround(points, 0))

  return `M${write(start)}${curves.join('')}Z`
}

function readMiddle(first: Point, second: Point): Point {
  return [(first[0] + second[0]) / 2, (first[1] + second[1]) / 2]
}

function readWithin(points: readonly Point[], place: number): Point {
  const nearestPlace = Math.min(Math.max(place, 0), points.length - 1)

  return points[nearestPlace] ?? CENTER
}

function readAround(points: readonly Point[], place: number): Point {
  return points.at(place % points.length) ?? CENTER
}

function write(point: Point): string {
  const across = Math.round(point[0] * 10) / 10
  const down = Math.round(point[1] * 10) / 10

  return `${across} ${down}`
}

const CENTER: Point = [100, 100]
