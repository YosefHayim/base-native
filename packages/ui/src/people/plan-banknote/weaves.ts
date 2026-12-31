import { FULL_TURN } from '../../motion/angles'
import type { PlanPattern } from '../avatar/plan-look'
import { placeOnTurn } from '../avatar/plan-rim'

interface Weave {
  pattern: PlanPattern
  isLarge: boolean
  // A trial is woven half: only the lower side.
  isHalf: boolean
  middle: number
  innerRadius: number
  // How far the lines go out from there.
  reach: number
}

interface Strands {
  strands: number
  // How often one line goes out and back on its way around.
  waves: number
}

// Fewer lines on a small picture, where they would run together.
const FINE_STRANDS: Readonly<Record<PlanPattern, Strands>> = {
  rays: { strands: 12, waves: 12 },
  lines: { strands: 6, waves: 16 },
  waves: { strands: 84, waves: 1 },
  marks: { strands: 10, waves: 40 },
}

const FEW_STRANDS: Readonly<Record<PlanPattern, Strands>> = {
  rays: { strands: 4, waves: 8 },
  lines: { strands: 2, waves: 12 },
  waves: { strands: 28, waves: 1 },
  marks: { strands: 2, waves: 24 },
}

const POINTS_PER_WAVE = 14

// The lines of a plan as two drawings, because the component turns one to the
// left and one to the right when a large picture arrives.
export function weaveLines(weave: Weave) {
  const strands = listStrands(weave)

  const evenStrands = strands.filter(function isEven(_, place) {
    return place % 2 == 0
  })
  const oddStrands = strands.filter(function isOdd(_, place) {
    return place % 2 == 1
  })

  return { evenLines: evenStrands.join(''), oddLines: oddStrands.join('') }
}

function listStrands(weave: Weave) {
  let { strands, waves } = FEW_STRANDS[weave.pattern]

  if (weave.isLarge) {
    strands = FINE_STRANDS[weave.pattern].strands
    waves = FINE_STRANDS[weave.pattern].waves
  }

  if (weave.pattern == 'waves') {
    return drawChain(weave, strands)
  }

  return Array.from({ length: strands }, function drawOne(_, strand) {
    const shift = (strand / strands) * FULL_TURN

    return drawStrand(weave, waves, shift)
  })
}

function drawStrand(weave: Weave, waves: number, shift: number) {
  const { pattern, isHalf, middle, innerRadius, reach } = weave
  const points = waves * POINTS_PER_WAVE
  let turn = FULL_TURN

  if (isHalf) {
    turn = FULL_TURN / 2
  }

  const places = Array.from({ length: points + 1 }, function follow(_, place) {
    const angle = (place / points) * turn
    const swing = Math.sin(angle * waves + shift)
    const height = readHeight(pattern, swing, angle)

    return placeOnTurn({
      middleX: middle,
      middleY: middle,
      angle,
      radius: innerRadius + reach * height,
    })
  })

  return `M${places.join('L')}`
}

// From 0 at the picture to 1 at the farthest line.
function readHeight(pattern: PlanPattern, swing: number, angle: number) {
  switch (pattern) {
    // Petals that open outward.
    case 'rays':
      return 0.04 + 0.94 * Math.sqrt((1 + swing) / 2)

    // A rope of a few strands.
    case 'lines':
    case 'waves':
      return 0.42 + 0.34 * swing

    // Fine waves that swell eight times, like the hours of a dial.
    case 'marks':
      return 0.5 + (0.25 + 0.22 * Math.cos(angle * 8)) * swing
  }
}

// Rings that cross each other.
function drawChain(weave: Weave, links: number) {
  const { isHalf, middle, innerRadius, reach } = weave
  const size = (reach * 0.48).toFixed(2)
  const width = (reach * 0.96).toFixed(2)
  let shownLinks = links

  if (isHalf) {
    shownLinks = links / 2
  }

  return Array.from({ length: shownLinks }, function drawLink(_, link) {
    const place = placeOnTurn({
      middleX: middle,
      middleY: middle,
      angle: (link / links) * FULL_TURN,
      radius: innerRadius + reach * 0.5,
    })

    return `M${place}m-${size} 0a${size} ${size} 0 1 0 ${width} 0a${size} ${size} 0 1 0 -${width} 0`
  })
}
