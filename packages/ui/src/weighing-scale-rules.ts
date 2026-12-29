export type ScaleSide = 'start' | 'end'

export interface ScaleWeight {
  id: string
  label: string
  // Any amount above 0, such as 1 for a small reason and 5 for a large one.
  weight: number
  side: ScaleSide
}

export interface SideTotals {
  start: number
  end: number
}

interface NamedWeight {
  // The id, or its own name for a weight whose id was there before.
  key: string
  weight: ScaleWeight
}

interface WeightMove {
  weights: readonly ScaleWeight[]
  key: string
  side: ScaleSide
}

interface PileOrder {
  weights: readonly ScaleWeight[]
  heightOf: (weight: ScaleWeight) => number
}

// Down on the end side is above 0, down on the start side is below it.
const FULL_TIP = 100
// One grain more is still seen.
const SMALLEST_TIP = 8

// Sums with decimals end a hair beside each other: 0.1 + 0.2 is not quite 0.3.
const DECIMALS = 6

export function sumSides(weights: readonly ScaleWeight[]): SideTotals {
  return { start: sumSide(weights, 'start'), end: sumSide(weights, 'end') }
}

function sumSide(weights: readonly ScaleWeight[], side: ScaleSide): number {
  let total = 0

  for (const weight of weights) {
    if (weight.side == side) {
      total += readWeight(weight)
    }
  }

  return Number(total.toFixed(DECIMALS))
}

// Nothing on a scale pulls upwards, and a missing amount weighs nothing.
export function readWeight({ weight }: ScaleWeight): number {
  if (Number.isFinite(weight) && weight > 0) {
    return weight
  }

  return 0
}

export function findHeavierSide({ start, end }: SideTotals): ScaleSide | null {
  if (start == end) {
    return null
  }

  if (start > end) {
    return 'start'
  }

  return 'end'
}

export function readLead({ start, end }: SideTotals): number {
  return Number(Math.abs(end - start).toFixed(DECIMALS))
}

// How far the beam hangs, from -100 to 100. What counts is the difference
// compared with everything on the scale, so 5 against 4 tips less than 2
// against 1.
export function readTip({ start, end }: SideTotals): number {
  const heavierSide = findHeavierSide({ start, end })

  if (heavierSide == null) {
    return 0
  }

  const share = readLead({ start, end }) / (start + end)
  const tip = SMALLEST_TIP + (FULL_TIP - SMALLEST_TIP) * share

  if (heavierSide == 'start') {
    return -tip
  }

  return tip
}

export function pickOtherSide(side: ScaleSide): ScaleSide {
  if (side == 'start') {
    return 'end'
  }

  return 'start'
}

// The moved weight lands on top of its new pile, so it goes to the end of the
// list.
export function moveWeight({ weights, key, side }: WeightMove): ScaleWeight[] {
  const stayingWeights: ScaleWeight[] = []
  const movedWeights: ScaleWeight[] = []

  for (const named of nameWeights(weights)) {
    if (named.key == key && named.weight.side != side) {
      movedWeights.push({ ...named.weight, side })
    } else {
      stayingWeights.push(named.weight)
    }
  }

  return [...stayingWeights, ...movedWeights]
}

// A list from outside can have the same id twice, and both weights stay.
export function nameWeights(weights: readonly ScaleWeight[]): NamedWeight[] {
  const timesSeen = new Map<string, number>()

  return weights.map(function nameWeight(weight) {
    const timesBefore = timesSeen.get(weight.id) ?? 0

    timesSeen.set(weight.id, timesBefore + 1)

    if (timesBefore == 0) {
      return { key: weight.id, weight }
    }

    return { key: `${weight.id} again ${timesBefore}`, weight }
  })
}

// How high each weight stands over its pan: on everything that came before it.
export function stackPiles({
  weights,
  heightOf,
}: PileOrder): Map<string, number> {
  const pileHeights = { start: 0, end: 0 }
  const standsAt = new Map<string, number>()

  for (const { key, weight } of nameWeights(weights)) {
    standsAt.set(key, pileHeights[weight.side])
    pileHeights[weight.side] += heightOf(weight)
  }

  return standsAt
}

// A key moves a weight to the side it points at.
export function readSideOfKey(
  key: string,
  isRightToLeft: boolean,
): ScaleSide | null {
  let startKey = 'ArrowLeft'
  let endKey = 'ArrowRight'

  if (isRightToLeft) {
    startKey = 'ArrowRight'
    endKey = 'ArrowLeft'
  }

  if (key == startKey) {
    return 'start'
  }

  if (key == endKey) {
    return 'end'
  }

  return null
}
