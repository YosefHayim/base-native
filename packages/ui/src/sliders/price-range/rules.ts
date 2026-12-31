import { keepBetween } from '../../device/keep-between'
import { DIGITS } from '../../words-and-labels/characters'

// The lowest price somebody pays, then the highest.
export type PriceRangeValue = readonly [number, number]

export type PriceHandle = 'lowest' | 'highest'

export type GrabbedPart = PriceHandle | 'both' | 'undecided'

export interface PriceScale {
  min: number
  max: number
  step: number
}

export interface RangeGrab {
  part: GrabbedPart
  range: PriceRangeValue
}

interface GrabRequest {
  place: number
  lowestPlace: number
  highestPlace: number
  // How far beside a handle a finger still takes it.
  reach: number
}

interface TypedPrice {
  handle: PriceHandle
  price: number
}

export function clampPrice(price: number, { min, max }: PriceScale): number {
  return keepBetween(price, min, max)
}

export function readPriceShare(price: number, scale: PriceScale): number {
  const span = scale.max - scale.min

  if (span <= 0) {
    return 0
  }

  return (clampPrice(price, scale) - scale.min) / span
}

export function snapPrice(price: number, scale: PriceScale): number {
  // The highest price need not be on a step, so it never snaps away from itself.
  if (price >= scale.max) {
    return scale.max
  }

  const steps = Math.round((price - scale.min) / scale.step)

  return clampPrice(cleanSum(scale.min + steps * scale.step), scale)
}

// From a price between two steps, such as a highest price, the first step goes to
// the nearest one in that direction.
export function readNextPrice(
  price: number,
  steps: number,
  scale: PriceScale,
): number {
  const stepsFromMin = cleanSum((price - scale.min) / scale.step)
  let nextSteps = Math.floor(stepsFromMin) + steps

  if (steps < 0) {
    nextSteps = Math.ceil(stepsFromMin) + steps
  }

  return snapPrice(scale.min + nextSteps * scale.step, scale)
}

// Adding up steps such as 0.1 leaves a tiny rest that would be shown.
function cleanSum(price: number): number {
  return Number(price.toFixed(6))
}

export function pickGrabbedPart({
  place,
  lowestPlace,
  highestPlace,
  reach,
}: GrabRequest): GrabbedPart {
  const toLowest = Math.abs(place - lowestPlace)
  const toHighest = Math.abs(place - highestPlace)
  const isOnHandle = Math.min(toLowest, toHighest) <= reach
  const areHandlesTogether = highestPlace - lowestPlace < reach

  // Two handles on one spot: the way the finger goes tells which one is meant.
  if (isOnHandle && areHandlesTogether) {
    return 'undecided'
  }

  const isBetween = place > lowestPlace && place < highestPlace

  if (isBetween && isOnHandle == false) {
    return 'both'
  }

  if (toLowest < toHighest) {
    return 'lowest'
  }

  return 'highest'
}

export function decidePart(part: GrabbedPart, movedShare: number): GrabbedPart {
  if (part != 'undecided') {
    return part
  }

  if (movedShare < 0) {
    return 'lowest'
  }

  if (movedShare > 0) {
    return 'highest'
  }

  return part
}

// The prices exactly under the finger, before they settle on a step.
export function moveRange(
  { part, range }: RangeGrab,
  movedPrice: number,
  scale: PriceScale,
): PriceRangeValue {
  const [lowest, highest] = range

  switch (part) {
    case 'lowest': {
      const highestAllowed = Math.max(scale.min, highest - scale.step)
      const nextLowest = clampPrice(lowest + movedPrice, scale)

      return [Math.min(highestAllowed, nextLowest), highest]
    }

    case 'highest': {
      const lowestAllowed = Math.min(scale.max, lowest + scale.step)
      const nextHighest = clampPrice(highest + movedPrice, scale)

      return [lowest, Math.max(lowestAllowed, nextHighest)]
    }

    case 'both': {
      const farthestDown = scale.min - lowest
      const farthestUp = scale.max - highest
      const move = Math.min(farthestUp, Math.max(farthestDown, movedPrice))

      return [lowest + move, highest + move]
    }

    case 'undecided':
      return range
  }
}

export function settleRange(
  grab: RangeGrab,
  movedPrice: number,
  scale: PriceScale,
): PriceRangeValue {
  const [lowest, highest] = moveRange(grab, movedPrice, scale)
  const [lowestBefore, highestBefore] = grab.range

  switch (grab.part) {
    case 'lowest':
      return [snapPrice(lowest, scale), highestBefore]

    case 'highest':
      return [lowestBefore, snapPrice(highest, scale)]

    case 'both': {
      const width = highestBefore - lowestBefore
      const settledLowest = snapPrice(lowest, scale)
      const settledHighest = clampPrice(cleanSum(settledLowest + width), scale)

      return [settledLowest, settledHighest]
    }

    case 'undecided':
      return grab.range
  }
}

// What a screen reader asks for. A switched-off range does not move.
export function readActionSteps(
  actionName: string,
  isDisabled: boolean,
): number {
  if (isDisabled) {
    return 0
  }

  if (actionName == 'increment') {
    return 1
  }

  if (actionName == 'decrement') {
    return -1
  }

  return 0
}

// What somebody types counts as it is. The other price moves out of the way.
export function placeTypedPrice(
  range: PriceRangeValue,
  { handle, price }: TypedPrice,
  scale: PriceScale,
): PriceRangeValue {
  const [lowest, highest] = range

  if (handle == 'lowest') {
    const highestAllowed = Math.max(scale.min, scale.max - scale.step)
    const typedLowest = Math.min(highestAllowed, clampPrice(price, scale))

    return [typedLowest, Math.max(highest, typedLowest + scale.step)]
  }

  const lowestAllowed = Math.min(scale.max, scale.min + scale.step)
  const typedHighest = Math.max(lowestAllowed, clampPrice(price, scale))

  return [Math.min(lowest, typedHighest - scale.step), typedHighest]
}

export function readTypedPrice(typedText: string): number | null {
  const characters = Array.from(typedText)
  const lastMark = Math.max(
    characters.lastIndexOf('.'),
    characters.lastIndexOf(','),
  )

  const digitsAfterMark = characters.slice(lastMark + 1).filter(isDigit)

  // Three digits after a mark are thousands: 1,200 and 1.200 are the same.
  const hasDecimals = lastMark >= 0 && digitsAfterMark.length != 3
  let cleanText = ''

  for (const [index, character] of characters.entries()) {
    if (isDigit(character)) {
      cleanText += character
    }

    if (hasDecimals && index == lastMark) {
      cleanText += '.'
    }
  }

  const price = Number.parseFloat(cleanText)

  if (Number.isNaN(price)) {
    return null
  }

  return price
}

function isDigit(character: string): boolean {
  return DIGITS.includes(character)
}

// How many there are between two prices. A bar that is only partly inside
// counts for that part.
export function countInRange(
  counts: readonly number[],
  [lowest, highest]: PriceRangeValue,
  { min, max }: Omit<PriceScale, 'step'>,
): number {
  const barWidth = (max - min) / counts.length
  let countInside = 0

  for (const [index, count] of counts.entries()) {
    const barStart = min + index * barWidth
    const insideStart = Math.max(barStart, lowest)
    const insideEnd = Math.min(barStart + barWidth, highest)
    const shareInside = Math.max(0, insideEnd - insideStart) / barWidth

    countInside += count * shareInside
  }

  return Math.round(countInside)
}
