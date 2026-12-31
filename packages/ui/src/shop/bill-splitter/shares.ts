import type { Direction } from '../../design/direction'
import type { BillShares } from './bill-splitter'

// Every amount here is a whole number of cents, so no cent can get lost.

interface Person {
  id: string
}

interface BorderMove {
  shares: readonly number[]
  borderIndex: number
  wantedShare: number
  step: number
}

interface BorderDrag {
  startShare: number
  movedX: number
  centsPerPixel: number
  direction: Direction
}

interface BorderKey {
  key: string
  share: number
  pairTotal: number
  step: number
  direction: Direction
}

interface ShareRemainder {
  personIndex: number
  remainder: number
}

const BIG_STEPS = 10

// Everybody gets their part rounded down. The cents that are left go one each to
// those who lost most by the rounding.
export function splitByWeight(
  total: number,
  weights: readonly number[],
): number[] {
  const weightSum = sumOf(weights)

  if (weightSum == 0) {
    return splitEvenly(total, weights.length)
  }

  const remainders = weights.map(function readRemainder(weight, personIndex) {
    return { personIndex, remainder: (total * weight) % weightSum }
  })

  const shares = weights.map(function roundDown(weight, personIndex) {
    const remainder = remainders[personIndex]?.remainder ?? 0

    return (total * weight - remainder) / weightSum
  })

  const leftCents = total - sumOf(shares)
  const luckyPeople = remainders
    .sort(byLargestRemainder)
    .slice(0, leftCents)
    .map(function readPersonIndex(shareRemainder) {
      return shareRemainder.personIndex
    })

  return shares.map(function giveLeftCent(share, personIndex) {
    if (luckyPeople.includes(personIndex)) {
      return share + 1
    }

    return share
  })
}

export function splitEvenly(total: number, peopleCount: number): number[] {
  if (peopleCount == 0) {
    return []
  }

  const sameWeights = new Array<number>(peopleCount).fill(1)

  return splitByWeight(total, sameWeights)
}

export function isSplitEvenly(shares: readonly number[]): boolean {
  return Math.max(...shares) - Math.min(...shares) <= 1
}

// A new person starts with nothing. When somebody left or the total changed, the
// others share the difference in proportion.
export function fitShares(
  sharesById: BillShares | undefined,
  total: number,
  people: readonly Person[],
): number[] {
  if (sharesById == null) {
    return splitEvenly(total, people.length)
  }

  const shares = people.map(function readShare(person) {
    return sharesById[person.id] ?? 0
  })

  if (sumOf(shares) == total) {
    return shares
  }

  return splitByWeight(total, shares)
}

export function writeSharesById(
  shares: readonly number[],
  people: readonly Person[],
): BillShares {
  const entries = people.map(function writeEntry(person, personIndex) {
    return [person.id, shares[personIndex] ?? 0]
  })

  return Object.fromEntries(entries)
}

export function holdsShares(
  knownShares: BillShares,
  sharesById: BillShares,
): boolean {
  return Object.entries(sharesById).every(function isKnown([personId, share]) {
    return knownShares[personId] == share
  })
}

// Only the two people beside the border change: what one gives, the other gets.
export function moveBorder({
  shares,
  borderIndex,
  wantedShare,
  step,
}: BorderMove): number[] {
  const pairTotal = readPairTotal(shares, borderIndex)
  const shareBefore = roundToStep(wantedShare, step, pairTotal)

  return shares.map(function readNextShare(share, personIndex) {
    if (personIndex == borderIndex) {
      return shareBefore
    }

    if (personIndex == borderIndex + 1) {
      return pairTotal - shareBefore
    }

    return share
  })
}

export function readPairTotal(
  shares: readonly number[],
  borderIndex: number,
): number {
  return sumOf(shares.slice(borderIndex, borderIndex + 2))
}

// The ends come first: a person can always pay nothing or all of it.
function roundToStep(share: number, step: number, pairTotal: number): number {
  if (share <= 0) {
    return 0
  }

  if (share >= pairTotal) {
    return pairTotal
  }

  const wholeStep = Math.max(1, Math.round(step))
  const roundedShare = Math.round(share / wholeStep) * wholeStep

  return Math.min(roundedShare, pairTotal)
}

export function readDraggedShare({
  startShare,
  movedX,
  centsPerPixel,
  direction,
}: BorderDrag): number {
  return startShare + movedX * readRightStep(centsPerPixel, direction)
}

export function readKeyedShare({
  key,
  share,
  pairTotal,
  step,
  direction,
}: BorderKey): number | null {
  const rightStep = readRightStep(step, direction)

  switch (key) {
    case 'ArrowRight':
      return share + rightStep

    case 'ArrowLeft':
      return share - rightStep

    case 'ArrowUp':
      return share + step

    case 'ArrowDown':
      return share - step

    case 'PageUp':
      return share + step * BIG_STEPS

    case 'PageDown':
      return share - step * BIG_STEPS

    case 'Home':
      return 0

    case 'End':
      return pairTotal

    default:
      return null
  }
}

// The person before a border is on its right side in a right-to-left app.
function readRightStep(step: number, direction: Direction): number {
  if (direction == 'rtl') {
    return -step
  }

  return step
}

export function sumOf(amounts: readonly number[]): number {
  return amounts.reduce(function addAmount(sum, amount) {
    return sum + amount
  }, 0)
}

export function writePlainAmount(cents: number): string {
  return (cents / 100).toFixed(2)
}

function byLargestRemainder(first: ShareRemainder, second: ShareRemainder) {
  return second.remainder - first.remainder
}
