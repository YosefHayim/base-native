export type LessonStepKind = 'lesson' | 'test' | 'reward'

export interface LessonStep {
  id: string
  label: string
  description?: string
  kind?: LessonStepKind
}

export type LessonStepState = 'done' | 'current' | 'locked'

export interface TrailPoint {
  x: number
  y: number
}

interface Hill {
  center: TrailPoint
  radius: number
  seed: number
}

interface HillRing extends Hill {
  share: number
}

export const STEP_HEIGHT = 108

const POINTS_PER_STEP = 28
const POINTS_PER_RING = 48

// How far from the start edge each stop lies. No two bends are the same, and
// after eight stops it begins again.
const STOP_SHARES = [0.17, 0.8, 0.27, 0.86, 0.14, 0.72, 0.2, 0.84]

export function readStepState(
  index: number,
  doneCount: number,
): LessonStepState {
  if (index < doneCount) {
    return 'done'
  }

  if (index == doneCount) {
    return 'current'
  }

  return 'locked'
}

export function placeStop(index: number, width: number): TrailPoint {
  const share = STOP_SHARES[index % STOP_SHARES.length] ?? 0.5

  return { x: share * width, y: index * STEP_HEIGHT + STEP_HEIGHT / 2 }
}

// The words lie on the side with more room, away from the trail.
export function isOnStartSide(index: number): boolean {
  return placeStop(index, 1).x < 0.5
}

// The trail leaves a stop straight down and arrives from straight above, so it
// bends like a walked path. One stop and the next are always one step apart.
export function readTrailPoint(progress: number, width: number): TrailPoint {
  const stopIndex = Math.floor(progress)
  const share = progress - stopIndex
  const from = placeStop(stopIndex, width)
  const to = placeStop(stopIndex + 1, width)
  const eased = share * share * (3 - 2 * share)

  return {
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * share,
  }
}

export function drawTrail({
  from,
  to,
  width,
}: {
  from: number
  to: number
  width: number
}): string {
  if (to <= from) {
    return ''
  }

  const pointCount = Math.ceil((to - from) * POINTS_PER_STEP)
  const points: TrailPoint[] = []

  for (const index of Array.from({ length: pointCount + 1 }).keys()) {
    const progress = from + ((to - from) * index) / pointCount

    points.push(readTrailPoint(progress, width))
  }

  return joinPoints(points)
}

// A line of equal height around a hill: a circle with a few soft bends. The
// bends come from the seed, so a server draws the same hill as the phone.
export function drawHillRing({ center, radius, seed, share }: HillRing) {
  const points: TrailPoint[] = []

  for (const index of Array.from({ length: POINTS_PER_RING }).keys()) {
    const angle = (index / POINTS_PER_RING) * Math.PI * 2
    const wideBend = Math.sin(angle * 2 + seed) * 0.13
    const smallBend = Math.sin(angle * 3 + seed * 2.3) * 0.08
    const bends = 1 + (wideBend + smallBend) * (0.5 + share)

    points.push({
      x: center.x + Math.cos(angle) * radius * share * bends * 1.25,
      y: center.y + Math.sin(angle) * radius * share * bends,
    })
  }

  return `${joinPoints(points)}Z`
}

function joinPoints(points: readonly TrailPoint[]): string {
  const spots = points.map(function writePoint({ x, y }) {
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })

  return `M${spots.join('L')}`
}
