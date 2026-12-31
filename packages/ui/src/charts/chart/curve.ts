export interface ChartPoint {
  x: number
  y: number
}

export function hasKnownHeight({ y }: ChartPoint): boolean {
  return Number.isFinite(y)
}

// A line ends before an amount that nobody knows, and starts again after it.
export function splitAtGaps(points: readonly ChartPoint[]): ChartPoint[][] {
  const pieces: ChartPoint[][] = []
  let piece: ChartPoint[] = []

  for (const point of points) {
    if (hasKnownHeight(point)) {
      piece.push(point)
    } else {
      pieces.push(piece)
      piece = []
    }
  }

  pieces.push(piece)

  return pieces.filter(function hasPoints({ length }) {
    return length > 0
  })
}

// The slope of the curve at every amount, when the amounts stand one step
// apart. It never swings past a true amount: at a peak the curve lies flat.
export function readSlopes(amounts: readonly number[]): number[] {
  const steps = amounts.slice(1).map(function readStep(amount, index) {
    return amount - (amounts[index] ?? amount)
  })

  return amounts.map(function readSlope(_amount, index) {
    const stepBefore = steps[index - 1]
    const stepAfter = steps[index]

    if (stepBefore == null) {
      return stepAfter ?? 0
    }

    if (stepAfter == null) {
      return stepBefore
    }

    const turnsAround = stepBefore * stepAfter <= 0

    if (turnsAround) {
      return 0
    }

    const middle = (stepBefore + stepAfter) / 2
    const steepest = 2 * Math.min(Math.abs(stepBefore), Math.abs(stepAfter))

    return Math.sign(middle) * Math.min(Math.abs(middle), steepest)
  })
}

export function writeCurvePath(points: readonly ChartPoint[]): string {
  const [firstPoint] = points

  if (firstPoint == null) {
    return ''
  }

  const slopes = readSlopes(points.map(readHeight))

  const curves = points.slice(1).map(function writeCurveTo(point, index) {
    const start = points[index] ?? point
    const third = (point.x - start.x) / 3
    const startSlope = slopes[index] ?? 0
    const endSlope = slopes[index + 1] ?? 0
    const firstPull = `${start.x + third} ${start.y + startSlope / 3}`
    const secondPull = `${point.x - third} ${point.y - endSlope / 3}`

    return `C ${firstPull} ${secondPull} ${point.x} ${point.y}`
  })

  return `M ${firstPoint.x} ${firstPoint.y} ${curves.join(' ')}`
}

function readHeight(point: ChartPoint): number {
  return point.y
}

// Reads the same curve at more places, so lines with a different number of
// amounts can move into each other.
export function sampleCurve(
  amounts: readonly number[],
  sampleCount: number,
): number[] {
  const slopes = readSlopes(amounts)
  const lastIndex = amounts.length - 1
  const samples = Array.from({ length: sampleCount }).keys()

  return Array.from(samples, function readSample(sample) {
    const place = (sample / (sampleCount - 1)) * lastIndex
    const index = Math.min(Math.floor(place), Math.max(0, lastIndex - 1))
    const share = place - index
    const start = amounts[index] ?? 0
    const end = amounts[index + 1] ?? start

    return readBetween({
      start,
      end,
      startSlope: slopes[index] ?? 0,
      endSlope: slopes[index + 1] ?? 0,
      share,
    })
  })
}

interface CurvePiece {
  start: number
  end: number
  startSlope: number
  endSlope: number
  share: number
}

// The usual cubic curve between two points with a known slope at each.
function readBetween(piece: CurvePiece): number {
  const { start, end, startSlope, endSlope, share } = piece
  const left = 1 - share
  const firstPull = start + startSlope / 3
  const secondPull = end - endSlope / 3

  return (
    left * left * left * start +
    3 * left * left * share * firstPull +
    3 * left * share * share * secondPull +
    share * share * share * end
  )
}
