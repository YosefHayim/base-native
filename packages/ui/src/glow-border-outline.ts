export interface GlowBox {
  width: number
  height: number
}

interface OutlineRequest extends GlowBox {
  // The outer corners of what the light runs around.
  radius: number
  // How far the middle of the line lies inside the edge.
  inset: number
}

export interface GlowOutline {
  path: string
  length: number
}

// One stroke of the light. All strokes lie on each other, so where they meet
// the light is strongest.
export interface GlowStroke {
  dashes: number[]
  opacity: number
}

const TAIL_SHARE = 0.32
const SHORTEST_TAIL = 40
const LONGEST_TAIL = 260
const FRONT_SHARE = 0.1

// Points in a second. A small button and a wide card get the same calm light.
const SPEED = 150
const SHORTEST_ROUND = 2400
const LONGEST_ROUND = 7000

// Clockwise from the top left, along the middle of the line.
export function drawGlowOutline({
  width,
  height,
  radius,
  inset,
}: OutlineRequest): GlowOutline {
  const right = width - inset
  const bottom = height - inset
  const roundestCorner = Math.min(right - inset, bottom - inset) / 2
  const corner = Math.max(0, Math.min(radius - inset, roundestCorner))
  const turn = `A${corner} ${corner} 0 0 1`

  const path = [
    `M${inset + corner} ${inset}`,
    `H${right - corner}`,
    `${turn} ${right} ${inset + corner}`,
    `V${bottom - corner}`,
    `${turn} ${right - corner} ${bottom}`,
    `H${inset + corner}`,
    `${turn} ${inset} ${bottom - corner}`,
    `V${inset + corner}`,
    `${turn} ${inset + corner} ${inset}`,
    'Z',
  ].join('')

  const straightLines =
    2 * (right - inset - 2 * corner) + 2 * (bottom - inset - 2 * corner)

  return { path, length: straightLines + 2 * Math.PI * corner }
}

export function readRoundTime(length: number): number {
  const milliseconds = (length / SPEED) * 1000

  return Math.min(Math.max(milliseconds, SHORTEST_ROUND), LONGEST_ROUND)
}

// A line has only one opacity, so the tail is many strokes of different
// lengths. Every one is a dash that starts later and ends sooner than the one
// below it.
export function planGlowStrokes(
  length: number,
  strokeCount: number,
): GlowStroke[] {
  const wantedTail = Math.max(length * TAIL_SHARE, SHORTEST_TAIL)
  const tail = Math.min(wantedTail, LONGEST_TAIL, length * 0.8)
  const front = tail * FRONT_SHARE
  let strengthBelow = 0

  return Array.from({ length: strokeCount }, function planStroke(_, place) {
    const share = (place + 1) / strokeCount
    const shareLeftOut = place / strokeCount
    const start = tail * shareLeftOut
    const end = tail + front * (1 - shareLeftOut)
    const strength = share * share
    const opacity = 1 - (1 - strength) / (1 - strengthBelow)

    strengthBelow = strength

    return {
      dashes: [0, start, end - start, length - end],
      opacity,
    }
  })
}
