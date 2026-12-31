import { FULL_TURN } from '../../motion/angles'
import type { PlanPattern } from '../avatar/plan-look'
import { drawRim, placeOnTurn } from '../avatar/plan-rim'

interface CutRim {
  // Half of the picture's width.
  middle: number
  bandWidth: number
  isHalf: boolean
  // A small picture gets fewer and stronger lines.
  isLarge: boolean
}

interface CutLine {
  d: string
  strokeWidth: number
  strokeDasharray?: number[]
  strokeDashoffset?: number
}

// What is cut into the metal of each plan.
export function listCuts(pattern: PlanPattern, rim: CutRim): CutLine[] {
  switch (pattern) {
    case 'rays':
      return [cutCoinEdge(rim)]

    case 'lines':
      return cutGrooves(rim)

    case 'waves':
      return [cutWave(rim)]

    case 'marks':
      return cutMinuteMarks(rim)
  }
}

// The teeth are one line of short dashes, so all of them cost one shape.
function cutCoinEdge({ middle, bandWidth, isHalf, isLarge }: CutRim) {
  const radius = middle - bandWidth * 0.36
  let teeth = 60

  if (isLarge) {
    teeth = 180
  }

  const step = (radius * FULL_TURN) / teeth

  return {
    d: drawRim({ middle, radius, isHalf }),
    strokeDasharray: [step * 0.42, step * 0.58],
    strokeWidth: bandWidth * 0.62,
  }
}

function cutGrooves({ middle, bandWidth, isHalf, isLarge }: CutRim) {
  let depths = [0.5]
  let strokeWidth = 0.8

  if (isLarge) {
    depths = [0.24, 0.42, 0.6, 0.78]
    strokeWidth = 0.4
  }

  return depths.map(function cutGroove(depth) {
    const radius = middle - bandWidth * depth

    return { d: drawRim({ middle, radius, isHalf }), strokeWidth }
  })
}

const SHORT_MARK = { amount: 60, length: 0.26, width: 0.4 }
const LONG_MARK = { amount: 12, length: 0.56, width: 0.9 }

function cutMinuteMarks({ middle, bandWidth, isHalf, isLarge }: CutRim) {
  const radius = middle - bandWidth / 2
  let marks = [LONG_MARK]

  if (isLarge) {
    marks = [SHORT_MARK, LONG_MARK]
  }

  return marks.map(function cutMarks({ amount, length, width }) {
    const step = (radius * FULL_TURN) / amount

    return {
      d: drawRim({ middle, radius, isHalf }),
      strokeDasharray: [width, step - width],
      strokeDashoffset: width / 2,
      strokeWidth: bandWidth * length,
    }
  })
}

const POINTS_PER_WAVE = 10

function cutWave({ middle, bandWidth, isHalf }: CutRim) {
  const radius = middle - bandWidth / 2
  const waves = Math.round(radius * 0.9)
  const points = waves * POINTS_PER_WAVE
  let turn = FULL_TURN

  if (isHalf) {
    turn = FULL_TURN / 2
  }

  const places = Array.from({ length: points + 1 }, function follow(_, place) {
    const share = place / points
    const swing = Math.sin(share * waves * FULL_TURN) * bandWidth * 0.24

    return placeOnTurn({
      middleX: middle,
      middleY: middle,
      angle: share * turn,
      radius: radius + swing,
    })
  })

  return { d: `M${places.join('L')}`, strokeWidth: 0.65 }
}
