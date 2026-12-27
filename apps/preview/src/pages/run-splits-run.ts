import type { RunPoint } from 'base-native/run-splits'

interface RunSpot {
  east: number
  north: number
}

interface CurvePiece {
  before: RunSpot
  from: RunSpot
  to: RunSpot
  after: RunSpot
}

interface RunPlan {
  way: readonly RunSpot[]
  meters: number
  // Seconds for each kilometre. The last one also counts for what is left.
  paces: readonly number[]
}

const METERS_PER_DEGREE = 111_320
const HOME = { latitude: 52.36, longitude: 4.86 }
const POINTS_PER_PIECE = 14

// Around the lake, through the park and home along the river.
const LAKE_WAY = [
  { east: 0, north: 0 },
  { east: 260, north: 130 },
  { east: 520, north: 90 },
  { east: 760, north: 260 },
  { east: 820, north: 560 },
  { east: 1080, north: 760 },
  { east: 1440, north: 800 },
  { east: 1800, north: 700 },
  { east: 2060, north: 820 },
  { east: 2380, north: 760 },
  { east: 2520, north: 480 },
  { east: 2380, north: 220 },
  { east: 2080, north: 160 },
  { east: 1880, north: 330 },
  { east: 1620, north: 420 },
  { east: 1400, north: 260 },
  { east: 1240, north: 20 },
  { east: 940, north: -120 },
  { east: 620, north: -100 },
  { east: 340, north: -180 },
  { east: 90, north: -90 },
]

const RIVER_WAY = [
  { east: 0, north: 0 },
  { east: 240, north: 160 },
  { east: 420, north: 420 },
  { east: 760, north: 470 },
  { east: 960, north: 700 },
  { east: 1300, north: 720 },
  { east: 1500, north: 960 },
  { east: 1860, north: 930 },
]

export const LAKE_RUN = createRun({
  way: LAKE_WAY,
  meters: 8420,
  paces: [321, 312, 305, 299, 311, 328, 304, 291, 283],
})

export const RIVER_RUN = createRun({
  way: RIVER_WAY,
  meters: 5000,
  paces: [296, 291, 288, 284, 272],
})

export const HALF_MARATHON = createRun({
  way: LAKE_WAY,
  meters: 21_100,
  paces: [
    312, 306, 304, 303, 303, 302, 301, 303, 302, 300, 301, 304, 306, 309, 311,
    315, 319, 322, 318, 308, 296,
  ],
})

function createRun({ way, meters, paces }: RunPlan): RunPoint[] {
  const spots = drawCurve(way)
  const drawnMeters = measureWay(spots)
  const size = meters / drawnMeters
  const metersPerLongitude =
    METERS_PER_DEGREE * Math.cos((HOME.latitude * Math.PI) / 180)

  const points: RunPoint[] = []
  let metersRun = 0
  let seconds = 0
  let previous: RunSpot | undefined

  for (const spot of spots) {
    if (previous != null) {
      const step = measureStep(previous, spot) * size
      const kilometre = Math.floor(metersRun / 1000)
      const pace = paces[kilometre] ?? paces.at(-1) ?? 300

      metersRun += step
      seconds += (step / 1000) * pace
    }

    points.push({
      latitude: HOME.latitude + (spot.north * size) / METERS_PER_DEGREE,
      longitude: HOME.longitude + (spot.east * size) / metersPerLongitude,
      seconds,
    })
    previous = spot
  }

  return points
}

function measureWay(spots: readonly RunSpot[]): number {
  let meters = 0

  for (const [index, spot] of spots.entries()) {
    const previous = spots[index - 1]

    if (previous != null) {
      meters += measureStep(previous, spot)
    }
  }

  return meters
}

function measureStep(from: RunSpot, to: RunSpot): number {
  return Math.hypot(to.east - from.east, to.north - from.north)
}

function drawCurve(way: readonly RunSpot[]): RunSpot[] {
  const spots: RunSpot[] = []

  for (const [index, from] of way.entries()) {
    const to = way[index + 1]

    if (to == null) {
      spots.push(from)
      continue
    }

    const piece = {
      before: way[index - 1] ?? from,
      from,
      to,
      after: way[index + 2] ?? to,
    }

    for (const step of Array.from({ length: POINTS_PER_PIECE }).keys()) {
      spots.push(findSpot(piece, step / POINTS_PER_PIECE))
    }
  }

  return spots
}

function findSpot(piece: CurvePiece, share: number): RunSpot {
  const { before, from, to, after } = piece

  return {
    east: bend([before.east, from.east, to.east, after.east], share),
    north: bend([before.north, from.north, to.north, after.north], share),
  }
}

// A Catmull-Rom curve: it goes through every spot without a corner.
function bend(
  [before, from, to, after]: readonly [number, number, number, number],
  share: number,
): number {
  const slope = (to - before) * share
  const swing = (2 * before - 5 * from + 4 * to - after) * share ** 2
  const landing = (3 * from - before - 3 * to + after) * share ** 3

  return from + (slope + swing + landing) / 2
}
