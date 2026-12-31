export const SHEET_SIDE = 2600
export const MIDDLE = SHEET_SIDE / 2
export const MOON_RADIUS = 560

// A ray stands on the edge of the moon and turns to a side as it rises.
export interface OpenRay {
  angle: number
  // In widths of the moon.
  length: number
  turn: number
  // How far it turns to the streamer in the middle of its group.
  streamerTurn: number
  footRadius: number
}

export interface ArchedRay extends OpenRay {
  fromArchMiddle: number
  // 0 is an open ray, 1 an arch with both feet on the sun.
  closing: number
}

interface SheetPoint {
  x: number
  y: number
}

// The way from an open ray to an arch: first it sinks to its foot, then the
// arch rises as a whole. So it never crosses the rays beside it.
const SINKING_SHARE = 0.4
const ARCH_HEIGHT = 1.02
// How far a bend lies from its point for a quarter of a circle.
const ROUND_BEND = 0.552

function findPoint(angle: number, radius: number): SheetPoint {
  return {
    x: MIDDLE + Math.cos(angle) * radius,
    y: MIDDLE + Math.sin(angle) * radius,
  }
}

function findRayPoint(ray: OpenRay, way: number): SheetPoint {
  const height = ray.length * way
  const settled = 1 - Math.exp(-height * 3.2)
  const angle = ray.angle + (ray.turn + ray.streamerTurn * settled) * settled

  return findPoint(angle, ray.footRadius + MOON_RADIUS * height)
}

function shapeRay(ray: OpenRay) {
  const foot = findRayPoint(ray, 0)
  const middle = findRayPoint(ray, 0.5)
  const tip = findRayPoint(ray, 1)

  // The curve goes through the middle, so its bend lies twice as far out.
  const bend = {
    x: 2 * middle.x - (foot.x + tip.x) / 2,
    y: 2 * middle.y - (foot.y + tip.y) / 2,
  }

  return { foot, bend, tip }
}

// A thin blade: wide at the foot, a point at the end.
export function writeOpenRay(ray: OpenRay, footWidth: number): string {
  const { foot, bend, tip } = shapeRay(ray)
  const sideX = (-Math.sin(ray.angle) * footWidth) / 2
  const sideY = (Math.cos(ray.angle) * footWidth) / 2
  const start = { x: foot.x + sideX, y: foot.y + sideY }
  const end = { x: foot.x - sideX, y: foot.y - sideY }
  const firstBend = { x: bend.x + sideX / 2, y: bend.y + sideY / 2 }
  const lastBend = { x: bend.x - sideX / 2, y: bend.y - sideY / 2 }

  return `${writeStart(start)}q${writeSteps(start, [firstBend, tip])} ${writeSteps(tip, [lastBend, end])}z`
}

export function writeArchedRay(ray: ArchedRay): string {
  if (ray.closing < SINKING_SHARE) {
    const length = ray.length * (1 - ray.closing / SINKING_SHARE)
    const { foot, bend, tip } = shapeRay({ ...ray, length })

    return `${writeStart(foot)}q${writeSteps(foot, [bend, tip])}`
  }

  const risen = (ray.closing - SINKING_SHARE) / (1 - SINKING_SHARE)

  return writeArch(ray, risen)
}

function writeArch(ray: ArchedRay, risen: number): string {
  const { angle, fromArchMiddle, footRadius } = ray
  const height = Math.abs(fromArchMiddle) * ARCH_HEIGHT * MOON_RADIUS * risen
  const topRadius = footRadius + height
  const lastAngle = angle - 2 * fromArchMiddle

  const foot = findPoint(angle, footRadius)
  const footBend = findPoint(angle, footRadius + height * ROUND_BEND)
  const topBend = findPoint(
    angle - fromArchMiddle * (1 - ROUND_BEND),
    topRadius / Math.cos(fromArchMiddle * ROUND_BEND),
  )
  const top = findPoint(angle - fromArchMiddle, topRadius)
  const lastBend = findPoint(lastAngle, footRadius + height * ROUND_BEND)
  const lastFoot = findPoint(lastAngle, footRadius)

  // `s` goes on with the bend of the first half on the other side of the top.
  return `${writeStart(foot)}c${writeSteps(foot, [footBend, topBend, top])}s${writeSteps(top, [lastBend, lastFoot])}`
}

function writeStart({ x, y }: SheetPoint): string {
  return `M${Math.round(x)} ${Math.round(y)}`
}

// Every point as its distance from the same start, which is shorter to write.
function writeSteps(start: SheetPoint, points: readonly SheetPoint[]): string {
  const steps = points.map(function writeStep(point) {
    const stepX = Math.round(point.x) - Math.round(start.x)
    const stepY = Math.round(point.y) - Math.round(start.y)

    return `${stepX} ${stepY}`
  })

  return steps.join(' ')
}
