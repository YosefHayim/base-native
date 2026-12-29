export type SizeUnit = 'cm' | 'in'

// Always in centimeters, from the smallest body that fits to the largest.
export type SizeRange = readonly [from: number, to: number]

export interface BodyMeasure {
  id: string
  // Such as "Chest".
  label: string
  // Where to hold the tape, in one line.
  how?: string
}

export interface GuideSize {
  id: string
  // Such as "M" or "42".
  label: string
  // What it is called elsewhere, such as "EU 48".
  otherName?: string
  // A range for each measure. A size may leave one out.
  ranges: Readonly<Record<string, SizeRange>>
  // Shown and suggested, but it can't be chosen, such as a size that is sold out.
  disabled?: boolean
}

// In centimeters, whichever unit is shown. Null is a field that is still empty.
export type Measurements = Readonly<Record<string, number | null>>

export type SizeAdvice =
  | { kind: 'no-measures' }
  | { kind: 'fits'; size: GuideSize }
  | { kind: 'between'; closer: GuideSize; looser: GuideSize }
  // The chest says S and the waist says L. Only the largest has room for both.
  | { kind: 'mixed'; smallest: GuideSize; largest: GuideSize }
  | {
      kind: 'outside'
      measure: BodyMeasure
      side: 'below' | 'above'
      // Where the table starts or ends, in centimeters.
      limit: number
    }
  // 36 typed as centimeters, where only 36 inches would be a chest.
  | { kind: 'other-unit'; measure: BodyMeasure; unit: SizeUnit }

const CENTIMETERS_IN_AN_INCH = 2.54

// Somebody who types 92 has typed 9 first. That is no chest yet.
const SMALLEST_SHARE_OF_A_MEASURE = 0.5

export function readOtherUnit(unit: SizeUnit): SizeUnit {
  if (unit == 'cm') {
    return 'in'
  }

  return 'cm'
}

// What a person typed is kept as it is. Only what is shown gets rounded, so
// 36 inches are still 36 inches after a look at the centimeters.
export function toCentimeters(amount: number, unit: SizeUnit): number {
  if (unit == 'in') {
    return amount * CENTIMETERS_IN_AN_INCH
  }

  return amount
}

export function readShownAmount(centimeters: number, unit: SizeUnit): number {
  let amount = centimeters

  if (unit == 'in') {
    amount = centimeters / CENTIMETERS_IN_AN_INCH
  }

  return Math.round(amount * 10) / 10
}

interface SizeWithRange {
  size: GuideSize
  // Its place in the whole table. 0 is the smallest size.
  place: number
  from: number
  to: number
}

function listSizesWithRange(
  sizes: readonly GuideSize[],
  measureId: string,
): SizeWithRange[] {
  const sizesWithRange: SizeWithRange[] = []

  for (const [place, size] of sizes.entries()) {
    const range = size.ranges[measureId]

    if (range != null) {
      const [from, to] = range

      sizesWithRange.push({ size, place, from, to })
    }
  }

  return sizesWithRange
}

export function isInsideRange(
  range: SizeRange | undefined,
  centimeters: number | null | undefined,
): boolean {
  if (range == null || centimeters == null) {
    return false
  }

  const [from, to] = range

  return centimeters >= from && centimeters <= to
}

// 0 is a body that only just needs this size, 1 is one that nearly needs the
// next.
export function readPlaceInRange(
  [from, to]: SizeRange,
  centimeters: number,
): number {
  if (from == to) {
    return 0.5
  }

  return (centimeters - from) / (to - from)
}

interface FittingPlaces {
  smallest: number
  largest: number
}

// The sizes that one measure points to: one size, or the two it lies between.
function findFittingPlaces(
  sizesWithRange: readonly SizeWithRange[],
  centimeters: number,
): FittingPlaces | null {
  const fittingSizes = sizesWithRange.filter(function hasRoom({ from, to }) {
    return isInsideRange([from, to], centimeters)
  })
  const [firstFitting] = fittingSizes
  const lastFitting = fittingSizes.at(-1)

  if (firstFitting != null && lastFitting != null) {
    // Wide ranges can lie over each other. Then the middle one fits best.
    let smallest = firstFitting.place
    let largest = lastFitting.place

    while (largest - smallest > 1) {
      smallest += 1
      largest -= 1
    }

    return { smallest, largest }
  }

  const sizeBelow = sizesWithRange.findLast(function endsBefore({ to }) {
    return to < centimeters
  })
  const sizeAbove = sizesWithRange.find(function startsAfter({ from }) {
    return from > centimeters
  })

  if (sizeBelow == null || sizeAbove == null) {
    return null
  }

  return { smallest: sizeBelow.place, largest: sizeAbove.place }
}

interface TableEnds {
  start: number
  end: number
}

function readTableEnds(sizesWithRange: readonly SizeWithRange[]): TableEnds {
  const starts = sizesWithRange.map(function readFrom({ from }) {
    return from
  })
  const ends = sizesWithRange.map(function readTo({ to }) {
    return to
  })

  return { start: Math.min(...starts), end: Math.max(...ends) }
}

function isInsideTable(centimeters: number, { start, end }: TableEnds) {
  return centimeters >= start && centimeters <= end
}

interface SizeQuestion {
  measures: readonly BodyMeasure[]
  // From the smallest to the largest.
  sizes: readonly GuideSize[]
  measurements: Measurements
  // The unit that somebody is typing in.
  unit: SizeUnit
}

// A suggestion from the numbers in the table, and never more than that. A
// measure that isn't in the table gives no size at all, because a wrong size
// costs more than an honest answer.
export function adviseSize({
  measures,
  sizes,
  measurements,
  unit,
}: SizeQuestion): SizeAdvice {
  const placesOfMeasures: FittingPlaces[] = []

  for (const measure of measures) {
    const centimeters = measurements[measure.id]
    const sizesWithRange = listSizesWithRange(sizes, measure.id)

    if (centimeters == null || sizesWithRange.length == 0) {
      continue
    }

    const ends = readTableEnds(sizesWithRange)

    if (isInsideTable(centimeters, ends) == false) {
      const otherUnit = readOtherUnit(unit)
      const typedAmount = readShownAmount(centimeters, unit)
      const inOtherUnit = toCentimeters(typedAmount, otherUnit)

      if (isInsideTable(inOtherUnit, ends)) {
        return { kind: 'other-unit', measure, unit: otherUnit }
      }

      if (centimeters > ends.end) {
        return { kind: 'outside', measure, side: 'above', limit: ends.end }
      }

      if (centimeters > ends.start * SMALLEST_SHARE_OF_A_MEASURE) {
        return { kind: 'outside', measure, side: 'below', limit: ends.start }
      }

      continue
    }

    const places = findFittingPlaces(sizesWithRange, centimeters)

    if (places != null) {
      placesOfMeasures.push(places)
    }
  }

  return joinPlaces(sizes, placesOfMeasures)
}

function joinPlaces(
  sizes: readonly GuideSize[],
  placesOfMeasures: readonly FittingPlaces[],
): SizeAdvice {
  const smallestPlaces = placesOfMeasures.map(function readSmallest(places) {
    return places.smallest
  })
  const largestPlaces = placesOfMeasures.map(function readLargest(places) {
    return places.largest
  })

  // Every measure fits the sizes from the one to the other.
  const closerPlace = Math.max(...smallestPlaces)
  const looserPlace = Math.min(...largestPlaces)
  const closer = sizes[closerPlace]
  const looser = sizes[looserPlace]

  if (closer == null || looser == null) {
    return { kind: 'no-measures' }
  }

  if (closerPlace == looserPlace) {
    return { kind: 'fits', size: closer }
  }

  if (closerPlace < looserPlace) {
    return { kind: 'between', closer, looser }
  }

  // Now they are the other way round: no size fits every measure.
  return { kind: 'mixed', smallest: looser, largest: closer }
}

export function listSuggestedSizes(advice: SizeAdvice): GuideSize[] {
  switch (advice.kind) {
    case 'fits':
      return [advice.size]

    case 'between':
      return [advice.closer, advice.looser]

    case 'mixed':
      return [advice.largest]

    case 'no-measures':
    case 'outside':
    case 'other-unit':
      return []
  }
}

interface FirstStep {
  sizes: readonly GuideSize[]
  measureId: string
  unit: SizeUnit
}

// A press on plus in an empty field starts at the middle of the table, and not
// at half a centimeter.
export function readFirstMeasurement({
  sizes,
  measureId,
  unit,
}: FirstStep): number {
  const sizesWithRange = listSizesWithRange(sizes, measureId)
  const middleSize = sizesWithRange[Math.floor(sizesWithRange.length / 2)]

  if (middleSize == null) {
    return 0
  }

  const middle = (middleSize.from + middleSize.to) / 2
  const wholeAmount = Math.round(readShownAmount(middle, unit))

  return toCentimeters(wholeAmount, unit)
}

export function writeAmount(amount: number, locale: string | undefined) {
  return amount.toLocaleString(locale, {
    maximumFractionDigits: 1,
    numberingSystem: 'latn',
  })
}

interface RangeToWrite {
  range: SizeRange
  unit: SizeUnit
  locale: string | undefined
}

// "88–96", or one number where the shop gave no room.
export function writeRange({
  range: [from, to],
  unit,
  locale,
}: RangeToWrite): string {
  const start = writeAmount(readShownAmount(from, unit), locale)
  const end = writeAmount(readShownAmount(to, unit), locale)

  if (start == end) {
    return start
  }

  return `${start}–${end}`
}
