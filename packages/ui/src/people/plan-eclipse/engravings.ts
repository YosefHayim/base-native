import type { PlanPattern } from '../avatar/plan-look'
import { placeOnTurn } from '../avatar/plan-rim'

export interface Crescent {
  // The middle of the picture, on the square of the disc.
  pictureX: number
  pictureY: number
  pictureRadius: number
  discRadius: number
  // How far the disc has come out from behind the picture, and to which side.
  rise: number
  direction: number
}

interface Engraving {
  crescent: Crescent
  pattern: PlanPattern
  isLarge: boolean
  // Half of the turn that the word needs. The lines leave it free.
  wordHalfTurn: number
}

interface Band {
  crescent: Crescent
  isLarge: boolean
  // Both in radians, from the thickest place of the crescent.
  from: number
  to: number
}

// The lines run nearly to both points of the crescent.
const LINES_HALF_TURN = 1.42

// All the lines of a plan in one path, so they cost one shape.
export function engraveCrescent(engraving: Engraving) {
  const { crescent, pattern, isLarge, wordHalfTurn } = engraving

  if (wordHalfTurn == 0) {
    return engraveBand(pattern, {
      crescent,
      isLarge,
      from: -LINES_HALF_TURN,
      to: LINES_HALF_TURN,
    })
  }

  const beforeWord = engraveBand(pattern, {
    crescent,
    isLarge,
    from: -LINES_HALF_TURN,
    to: -wordHalfTurn,
  })
  const afterWord = engraveBand(pattern, {
    crescent,
    isLarge,
    from: wordHalfTurn,
    to: LINES_HALF_TURN,
  })

  return beforeWord + afterWord
}

function engraveBand(pattern: PlanPattern, band: Band) {
  switch (pattern) {
    case 'rays':
      return engraveRays(band)

    case 'lines':
      return engraveGrooves(band)

    case 'waves':
      return engraveWaves(band)

    case 'marks':
      return engraveMarks(band)
  }
}

function engraveRays({ crescent, isLarge, from, to }: Band) {
  let step = 0.28

  if (isLarge) {
    step = 0.045
  }

  const rays = listTurns({ from, to, step }).map(function drawRay(turn) {
    const inner = placeInCrescent(crescent, turn, 0)
    const outer = placeInCrescent(crescent, turn, 1)

    return `M${inner}L${outer}`
  })

  return rays.join('')
}

const EVERY_FIFTH = 5

// Like the minutes of a watch: short ones, and a longer one every fifth.
function engraveMarks({ crescent, isLarge, from, to }: Band) {
  let step = 0.28

  if (isLarge) {
    step = 0.06
  }

  const marks = listTurns({ from, to, step }).map(
    function drawMark(turn, place) {
      const isShort = isLarge && place % EVERY_FIFTH != 0
      let innerDepth = 0.35

      if (isShort) {
        innerDepth = 0.68
      }

      const inner = placeInCrescent(crescent, turn, innerDepth)
      const outer = placeInCrescent(crescent, turn, 0.9)

      return `M${inner}L${outer}`
    },
  )

  return marks.join('')
}

const FINE_GROOVES = [0.08, 0.19, 0.3, 0.41, 0.52, 0.63, 0.74, 0.85]
const FEW_GROOVES = [0.36, 0.68]

function engraveGrooves({ crescent, isLarge, from, to }: Band) {
  let depths = FEW_GROOVES

  if (isLarge) {
    depths = FINE_GROOVES
  }

  const turns = listTurns({ from, to, step: SMOOTH_STEP })
  const grooves = depths.map(function drawGroove(depth) {
    const places = turns.map(function followGroove(turn) {
      return placeInCrescent(crescent, turn, depth)
    })

    return `M${places.join('L')}`
  })

  return grooves.join('')
}

const FINE_WAVES = { swingsPerRadian: 26, shifts: [0, 1, 2, 3, 4, 5] }
const FEW_WAVES = { swingsPerRadian: 11, shifts: [0, 3] }

function engraveWaves({ crescent, isLarge, from, to }: Band) {
  let { swingsPerRadian, shifts } = FEW_WAVES

  if (isLarge) {
    swingsPerRadian = FINE_WAVES.swingsPerRadian
    shifts = FINE_WAVES.shifts
  }

  const turns = listTurns({ from, to, step: SMOOTH_STEP })
  const waves = shifts.map(function drawWave(shift) {
    const places = turns.map(function followWave(turn) {
      const swing = Math.sin(turn * swingsPerRadian + shift)

      return placeInCrescent(crescent, turn, 0.5 + 0.36 * swing)
    })

    return `M${places.join('L')}`
  })

  return waves.join('')
}

interface TurnRange {
  from: number
  to: number
  step: number
}

const SMOOTH_STEP = 0.03

function listTurns({ from, to, step }: TurnRange) {
  const steps = Math.max(1, Math.round((to - from) / step))

  return Array.from({ length: steps + 1 }, function placeTurn(_, place) {
    return from + ((to - from) * place) / steps
  })
}

// How far the disc stands out from behind the picture, seen from the middle of
// the picture in one direction. It stands out most where it rises to, and not at
// all on the other side.
export function measureThickness(crescent: Crescent, turn: number) {
  const { rise, discRadius, pictureRadius } = crescent
  const sideways = rise * Math.sin(turn)
  const edgeFromPicture =
    rise * Math.cos(turn) + Math.sqrt(discRadius ** 2 - sideways ** 2)

  return Math.max(0, edgeFromPicture - pictureRadius)
}

// A depth of 0 is the edge of the picture, and 1 the edge of the disc.
function placeInCrescent(crescent: Crescent, turn: number, depth: number) {
  const { pictureX, pictureY, pictureRadius, direction } = crescent
  const thickness = measureThickness(crescent, turn)

  return placeOnTurn({
    middleX: pictureX,
    middleY: pictureY,
    angle: direction + turn,
    radius: pictureRadius + thickness * depth,
  })
}
