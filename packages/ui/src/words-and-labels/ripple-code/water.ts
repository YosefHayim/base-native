// The code lies on water. All places and lengths count in squares of the code.
import { FULL_TURN } from '../../motion/angles'

export interface CodePlace {
  x: number
  y: number
}

export interface Ripple extends CodePlace {
  // Seconds since the finger touched the water.
  age: number
}

export interface CodeSquare extends CodePlace {
  side: number
}

interface WaterMoment {
  // How many squares the code has along one side.
  codeSide: number
  ripples: readonly Ripple[]
}

// After this the water is flat again, and a camera can read the code.
export const RIPPLE_SECONDS = 1.6

const CROSSING_SECONDS = 0.6
const WAVE_LENGTH = 7
const WAVE_FADES_WITHIN = 11
const FARTHEST_PUSH = 0.75
const STRONGEST_SQUEEZE = 0.42

export function listDarkPlaces(
  darkLines: readonly (readonly boolean[])[],
): CodePlace[] {
  const darkPlaces: CodePlace[] = []

  for (const [y, line] of darkLines.entries()) {
    for (const [x, isDark] of line.entries()) {
      if (isDark) {
        darkPlaces.push({ x, y })
      }
    }
  }

  return darkPlaces
}

export function ageRipples(
  ripples: readonly Ripple[],
  seconds: number,
): readonly Ripple[] {
  return ripples
    .map(function makeOlder(ripple) {
      return { ...ripple, age: ripple.age + seconds }
    })
    .filter(function isStillMoving(ripple) {
      return ripple.age < RIPPLE_SECONDS
    })
}

// On flat water every square is back on its own place, at its full size.
export function floatSquare(
  place: CodePlace,
  { codeSide, ripples }: WaterMoment,
): CodeSquare {
  let pushRight = 0
  let pushDown = 0
  let height = 0

  for (const ripple of ripples) {
    const across = place.x + 0.5 - ripple.x
    const down = place.y + 0.5 - ripple.y
    const distance = Math.hypot(across, down)
    const wave = readWaveHeight({ age: ripple.age, distance, codeSide })

    height += wave

    // Right under the finger there is no direction to be pushed in.
    if (distance > 0) {
      pushRight += (across / distance) * wave
      pushDown += (down / distance) * wave
    }
  }

  const squeeze = Math.min(Math.abs(height), 1) * STRONGEST_SQUEEZE
  const side = 1 - squeeze
  const pushedRight = keepWithinOne(pushRight) * FARTHEST_PUSH
  const pushedDown = keepWithinOne(pushDown) * FARTHEST_PUSH

  return {
    x: place.x + pushedRight + squeeze / 2,
    y: place.y + pushedDown + squeeze / 2,
    side,
  }
}

interface WavePlace {
  age: number
  distance: number
  codeSide: number
}

// The wave starts at the finger and needs time to come to a square far away.
function readWaveHeight({ age, distance, codeSide }: WavePlace): number {
  const farthestWay = codeSide * Math.SQRT2
  const front = (age / CROSSING_SECONDS) * farthestWay
  const behindFront = front - distance

  if (behindFront <= 0 || age >= RIPPLE_SECONDS) {
    return 0
  }

  const swing = Math.sin((behindFront / WAVE_LENGTH) * FULL_TURN)
  const fading = Math.exp(-behindFront / WAVE_FADES_WITHIN)
  const spread = 1 / (1 + distance / codeSide)
  const calming = 1 - age / RIPPLE_SECONDS

  return swing * fading * spread * calming * 1.6
}

export function writeSquares(squares: readonly CodeSquare[]): string {
  const paths = squares.map(function writeSquare({ x, y, side }) {
    const left = roundForPath(x)
    const top = roundForPath(y)
    const length = roundForPath(side)

    return `M${left} ${top}h${length}v${length}h${-length}z`
  })

  return paths.join('')
}

function keepWithinOne(push: number): number {
  return Math.min(Math.max(push, -1), 1)
}

function roundForPath(length: number): number {
  return Math.round(length * 1000) / 1000
}
