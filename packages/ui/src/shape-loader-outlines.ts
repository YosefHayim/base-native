export type LoaderShape =
  'circle' | 'flower' | 'pill' | 'square' | 'sun' | 'triangle'

interface Corners {
  sideCount: number
  sharpness: number
}

interface Petals {
  petalCount: number
  depth: number
}

interface ShapeMix {
  from: readonly number[]
  to: readonly number[]
  share: number
}

interface LoaderMoment {
  shapes: readonly LoaderShape[]
  // Counts shapes: 2.5 is halfway through the change after the second one.
  moment: number
}

interface OutlinePlace {
  radii: readonly number[]
  side: number
}

const DIRECTIONS = Array.from(
  { length: 72 },
  function toDirection(_, position) {
    return (position / 72) * Math.PI * 2
  },
)

const TOP = -Math.PI / 2

// Every shape covers the same area, so none looks bigger than the one before.
const EVEN_SIZE = 0.71

// A shape changes in this part of its time and rests for the others.
const CHANGING_SHARE = 0.62
const OVERSHOOT = 1.1

const outlines: Readonly<Record<LoaderShape, readonly number[]>> = {
  circle: evenOut(DIRECTIONS.map(readCircle)),
  flower: evenOut(drawPetals({ petalCount: 4, depth: 0.17 })),
  pill: evenOut(DIRECTIONS.map(readPill)),
  square: evenOut(drawCorners({ sideCount: 4, sharpness: 9 })),
  sun: evenOut(drawPetals({ petalCount: 8, depth: 0.075 })),
  triangle: evenOut(drawCorners({ sideCount: 3, sharpness: 5 })),
}

export function readOutline(shape: LoaderShape): readonly number[] {
  return outlines[shape]
}

function readCircle(): number {
  return 1
}

function readPill(direction: number): number {
  const across = Math.cos(direction) / 1.35
  const along = Math.sin(direction) / 0.8

  return 1 / Math.sqrt(across * across + along * along)
}

function drawPetals({ petalCount, depth }: Petals): number[] {
  return DIRECTIONS.map(function readPetal(direction) {
    return 1 + depth * Math.cos(petalCount * direction)
  })
}

// The sides melt into each other. The sharper, the smaller the round corners.
function drawCorners({ sideCount, sharpness }: Corners): number[] {
  const sides = Array.from({ length: sideCount }, function toSide(_, side) {
    return TOP + Math.PI + (side / sideCount) * Math.PI * 2
  })

  return DIRECTIONS.map(function readCorner(direction) {
    let total = 0

    for (const side of sides) {
      const towardsSide = Math.max(Math.cos(direction - side), 0)

      total += towardsSide ** sharpness
    }

    return total ** (-1 / sharpness)
  })
}

function evenOut(radii: readonly number[]): number[] {
  let squares = 0

  for (const radius of radii) {
    squares += radius * radius
  }

  const averageSize = Math.sqrt(squares / radii.length)

  return radii.map(function toEvenSize(radius) {
    return (radius / averageSize) * EVEN_SIZE
  })
}

export function mixOutlines({ from, to, share }: ShapeMix): number[] {
  return from.map(function mixRadius(radius, position) {
    const nextRadius = to[position] ?? radius

    return radius + (nextRadius - radius) * share
  })
}

// Softly in, a little too far, and back.
export function easeChange(share: number): number {
  const missing = Math.min(share / CHANGING_SHARE, 1) - 1

  return 1 + (OVERSHOOT + 1) * missing ** 3 + OVERSHOOT * missing ** 2
}

export function readLoaderMoment({ shapes, moment }: LoaderMoment) {
  const step = Math.floor(moment)
  const share = easeChange(moment - step)
  const from = shapes[step % shapes.length] ?? 'circle'
  const to = shapes[(step + 1) % shapes.length] ?? 'circle'

  return {
    radii: mixOutlines({ from: outlines[from], to: outlines[to], share }),
    // A quarter with every change, and a slow turn that never stops.
    degrees: (step + share) * 90 + moment * 30,
  }
}

// A soft line through the middle of every two neighbours.
export function drawOutline({ radii, side }: OutlinePlace): string {
  const middle = side / 2

  const points = radii.map(function placePoint(radius, position) {
    const direction = (position / radii.length) * Math.PI * 2

    return {
      across: middle + Math.cos(direction) * radius * middle,
      down: middle + Math.sin(direction) * radius * middle,
    }
  })

  const curves = points.map(function drawCurve(point, position) {
    const nextPoint = points[(position + 1) % points.length] ?? point
    const endAcross = (point.across + nextPoint.across) / 2
    const endDown = (point.down + nextPoint.down) / 2
    const bend = `${point.across.toFixed(2)} ${point.down.toFixed(2)}`

    return `${bend} ${endAcross.toFixed(2)} ${endDown.toFixed(2)}`
  })

  const lastPoint = points.at(-1)
  const firstPoint = points[0]

  if (lastPoint == null || firstPoint == null) {
    return ''
  }

  const startAcross = (lastPoint.across + firstPoint.across) / 2
  const startDown = (lastPoint.down + firstPoint.down) / 2

  return `M${startAcross.toFixed(2)} ${startDown.toFixed(2)}Q${curves.join('Q')}Z`
}
