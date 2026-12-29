export interface BackgroundBox {
  width: number
  height: number
}

interface LineRequest extends BackgroundBox {
  lineIndex: number
  lineCount: number
}

interface GrainRequest {
  count: number
  side: number
  seed: number
}

interface Orbit {
  // Where on its round it starts, from 0 to 1.
  start: number
  reach: number
}

const ORBIT_STEPS = 24
const LINE_STEPS = 48

// The classic counter that looks random and gives the same list every time.
const NEXT_STEP = 16807
const LARGEST_NUMBER = 2147483647

// Two swells of one and two waves in the width, so the drawing repeats exactly
// after one width. Each line is a little behind its neighbour, like cloth.
export function drawDriftingLine({
  width,
  height,
  lineIndex,
  lineCount,
}: LineRequest): string {
  const lineShare = lineIndex / (lineCount - 1)
  const restingPlace = height * (0.12 + lineShare * 0.76)
  const swell = height * (0.1 + 0.1 * Math.sin(lineShare * Math.PI))

  const points = Array.from(
    { length: LINE_STEPS * 2 + 1 },
    function placePoint(_, step) {
      const widths = step / LINE_STEPS
      const turn = widths * Math.PI * 2
      const longWave = Math.sin(turn + lineShare * 2.6)
      const shortWave = Math.sin(turn * 2 + lineShare * 5.2) * 0.38
      const down = restingPlace + (longWave + shortWave) * swell

      return `${(widths * width).toFixed(1)} ${down.toFixed(1)}`
    },
  )

  return `M${points.join('L')}`
}

// One path of tiny strokes with round ends: thousands of grains, one drawing.
export function drawGrain({ count, side, seed }: GrainRequest): string {
  const grains: string[] = []
  let current = seed

  function pickPlace(): string {
    current = (current * NEXT_STEP) % LARGEST_NUMBER

    return ((current / LARGEST_NUMBER) * side).toFixed(1)
  }

  while (grains.length < count) {
    grains.push(`M${pickPlace()} ${pickPlace()}h.01`)
  }

  return grains.join('')
}

export function listOrbitMoments(): number[] {
  return Array.from({ length: ORBIT_STEPS + 1 }, function toMoment(_, step) {
    return step / ORBIT_STEPS
  })
}

// A slow round that comes back to where it began. Across and down use two
// different starts, so the path is an oval and not a line.
export function listOrbitPlaces({ start, reach }: Orbit): number[] {
  return listOrbitMoments().map(function toPlace(moment) {
    return Math.sin((moment + start) * Math.PI * 2) * reach
  })
}
