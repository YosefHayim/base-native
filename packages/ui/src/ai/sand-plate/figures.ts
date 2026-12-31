import { keepBetween } from '../../device/keep-between'

// The figures that sand makes on a plate that sounds, found by Ernst Chladni.

// A place on the plate goes from -1 to 1, left to right and far to near.
export interface PlatePlace {
  across: number
  deep: number
}

// The height of a square plate that sounds:
// cos(n π x) cos(m π y) ± cos(m π x) cos(n π y)
export interface Figure {
  n: number
  m: number
  sign: 1 | -1
}

interface GrainStart {
  place: PlatePlace
  // How far beside the still line this grain comes to rest.
  offLine: number
}

const STEPS_TO_THE_LINE = 9
const LONGEST_STEP = 0.07
// Keeps the walk short where the plate is nearly flat.
const LEAST_STEEPNESS = 0.4

export function readFigureHeight(figure: Figure, place: PlatePlace): number {
  const n = figure.n * Math.PI
  const m = figure.m * Math.PI
  const x = (place.across + 1) / 2
  const y = (place.deep + 1) / 2

  return (
    Math.cos(n * x) * Math.cos(m * y) +
    figure.sign * Math.cos(m * x) * Math.cos(n * y)
  )
}

// Walks a grain down the slope of the shaking plate to the nearest still line.
export function findStillPlace(
  figure: Figure,
  { place, offLine }: GrainStart,
): PlatePlace {
  const n = figure.n * Math.PI
  const m = figure.m * Math.PI
  let x = (place.across + 1) / 2
  let y = (place.deep + 1) / 2
  let stepsLeft = STEPS_TO_THE_LINE

  while (stepsLeft > 0) {
    const cosNX = Math.cos(n * x)
    const cosMX = Math.cos(m * x)
    const cosNY = Math.cos(n * y)
    const cosMY = Math.cos(m * y)

    const height = cosNX * cosMY + figure.sign * cosMX * cosNY
    const slopeX =
      -n * Math.sin(n * x) * cosMY - figure.sign * m * Math.sin(m * x) * cosNY
    const slopeY =
      -m * cosNX * Math.sin(m * y) - figure.sign * n * cosMX * Math.sin(n * y)

    const steepness =
      Math.sqrt(slopeX * slopeX + slopeY * slopeY) + LEAST_STEEPNESS
    const distance = height / steepness - offLine
    const walk = Math.max(-LONGEST_STEP, Math.min(LONGEST_STEP, distance))

    x -= (walk * slopeX) / steepness
    y -= (walk * slopeY) / steepness
    stepsLeft -= 1
  }

  return { across: keepOnPlate(x * 2 - 1), deep: keepOnPlate(y * 2 - 1) }
}

export function keepOnPlate(place: number): number {
  return keepBetween(place, -0.985, 0.985)
}
