export interface OutlineShape {
  width: number
  height: number
  radius: number
}

interface Point {
  x: number
  y: number
}

// The corner of a phone isn't a piece of a circle. It starts earlier and bends
// slowly, so the light doesn't jump where the straight side ends.
const CORNER_REACH = 1.16
const CORNER_POWER = 2.4
const STEPS_PER_CORNER = 32

// The outline of a device, moved inwards by the same distance everywhere, so
// that a border is as wide in a corner as on a side.
export function writeOutline(shape: OutlineShape, inset: number): string {
  const { width, height, radius } = shape
  const topLeft = listCornerPoints(radius, inset)

  const topRight = topLeft
    .map(function mirror({ x, y }) {
      return { x: width - x, y }
    })
    .reverse()

  const bottomRight = topLeft.map(function turnAround({ x, y }) {
    return { x: width - x, y: height - y }
  })

  const bottomLeft = topLeft
    .map(function mirror({ x, y }) {
      return { x, y: height - y }
    })
    .reverse()

  const points = [...topLeft, ...topRight, ...bottomRight, ...bottomLeft]

  return `M${points.map(writePoint).join('L')}Z`
}

// From the left side, around the corner, to the upper side.
function listCornerPoints(radius: number, inset: number): Point[] {
  const reach = radius * CORNER_REACH
  const steps = [...Array(STEPS_PER_CORNER + 1).keys()]

  return steps.map(function findPoint(step) {
    const angle = (step / STEPS_PER_CORNER) * (Math.PI / 2)
    const sideways = Math.max(0, Math.cos(angle))
    const upwards = Math.max(0, Math.sin(angle))

    const curvePower = 2 / CORNER_POWER
    const inwardPower = curvePower * (CORNER_POWER - 1)
    const inwardX = sideways ** inwardPower
    const inwardY = upwards ** inwardPower
    const inwardLength = Math.hypot(inwardX, inwardY)

    return {
      x:
        reach * (1 - sideways ** curvePower) + (inwardX / inwardLength) * inset,
      y: reach * (1 - upwards ** curvePower) + (inwardY / inwardLength) * inset,
    }
  })
}

function writePoint({ x, y }: Point) {
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}
