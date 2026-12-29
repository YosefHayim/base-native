export type GaugeLayout = 'half' | 'dial'
export type GaugeVariant = 'fill' | 'needle'

export interface GaugeArea {
  name: string
  // The highest value that still belongs to this area.
  upTo: number
  // Instead of the accent of the design.
  color?: string | undefined
}

export interface GaugeRange {
  min: number
  max: number
}

export interface PlacedArea extends GaugeArea {
  from: number
  startShare: number
  endShare: number
}

interface DialPoint {
  x: number
  y: number
}

// The drawing is always this wide and scales to the place it gets.
export const DRAWING_WIDTH = 200

export interface GaugeBox {
  center: DialPoint
  radius: number
  height: number
}

interface GaugeBoxRequest {
  layout: GaugeLayout
  // Around the ring, for the numbers.
  margin: number
  thickness: number
  // Below the ends of a half dial.
  foot: number
}

interface ArcRequest {
  center: DialPoint
  radius: number
  layout: GaugeLayout
  startShare: number
  endShare: number
}

interface SectorRequest extends ArcRequest {
  thickness: number
  // Between this piece and its neighbors.
  gap: number
}

interface NeedleRequest {
  center: DialPoint
  layout: GaugeLayout
  length: number
  share: number
}

const DIAL_TURNS = {
  half: { start: -90, sweep: 180 },
  dial: { start: -130, sweep: 260 },
}

const CORNER = 3
const NEEDLE_FOOT = 3.4
const NEEDLE_TIP = 0.9

export function readValueShare(value: number, { min, max }: GaugeRange) {
  if (max <= min) {
    return 0
  }

  return Math.min(1, Math.max(0, (value - min) / (max - min)))
}

// From the lowest to the highest area. One that lies outside is left out.
export function placeAreas(
  areas: readonly GaugeArea[],
  range: GaugeRange,
): PlacedArea[] {
  const placedAreas: PlacedArea[] = []
  let from = range.min

  const sortedAreas = [...areas].sort(function compareEnds(first, second) {
    return first.upTo - second.upTo
  })

  for (const area of sortedAreas) {
    const startShare = readValueShare(from, range)
    const endShare = readValueShare(area.upTo, range)

    if (endShare > startShare) {
      placedAreas.push({ ...area, from, startShare, endShare })
      from = area.upTo
    }
  }

  return placedAreas
}

export function findArea(
  value: number,
  areas: readonly PlacedArea[],
): PlacedArea | null {
  const lastArea = areas.at(-1)

  const area = areas.find(function reachesValue({ upTo }) {
    return value <= upTo
  })

  // A value above the maximum still belongs to the last area that ends there.
  if (area == null && lastArea?.endShare == 1) {
    return lastArea
  }

  return area ?? null
}

// The ends of the dial and every border between two areas, each only once.
export function listDialNumbers(
  areas: readonly PlacedArea[],
  { min, max }: GaugeRange,
): number[] {
  const borders = areas
    .map(function readEnd({ upTo }) {
      return upTo
    })
    .filter(function isInside(border) {
      return border > min && border < max
    })

  return [min, ...borders, max]
}

export function describeGaugeBox({
  layout,
  margin,
  thickness,
  foot,
}: GaugeBoxRequest): GaugeBox {
  const middle = DRAWING_WIDTH / 2
  const radius = middle - margin - thickness / 2
  const center = { x: middle, y: middle }

  if (layout == 'half') {
    return { center, radius, height: middle + foot }
  }

  const lowestPoint = readDialPoint({ center, radius, layout, share: 0 })

  return { center, radius, height: lowestPoint.y + thickness / 2 + foot }
}

interface ValueRoom {
  words: string
  // As large as the value may be, in points.
  fontSize: number
  // Inside the ring, in points.
  width: number
}

// A semibold digit is a little more than half as wide as it is high.
const LETTER_WIDTH = 0.58

// A long value is written smaller instead of running over the ring.
export function fitValueSize({ words, fontSize, width }: ValueRoom): number {
  const writtenWidth = words.length * LETTER_WIDTH

  if (writtenWidth * fontSize <= width) {
    return fontSize
  }

  return Math.floor(width / writtenWidth)
}

// How wide the ring is open at some height above its center.
export function readRingRoom(innerRadius: number, height: number): number {
  return 2 * Math.sqrt(Math.max(0, innerRadius ** 2 - height ** 2))
}

export function readDialPoint({
  center,
  radius,
  layout,
  share,
}: Omit<ArcRequest, 'startShare' | 'endShare'> & { share: number }): DialPoint {
  const { start, sweep } = DIAL_TURNS[layout]
  const radians = ((start + sweep * share) / 180) * Math.PI

  // 0 degrees points up, and the numbers grow with the clock.
  return {
    x: center.x + radius * Math.sin(radians),
    y: center.y - radius * Math.cos(radians),
  }
}

export function writeArcPath({
  center,
  radius,
  layout,
  startShare,
  endShare,
}: ArcRequest): string {
  const start = readDialPoint({ center, radius, layout, share: startShare })
  const end = readDialPoint({ center, radius, layout, share: endShare })
  const largeArc = readLargeArc(layout, endShare - startShare)

  return `M ${writePoint(start)} A ${radius} ${radius} 0 ${largeArc} 1 ${writePoint(end)}`
}

// One piece of the ring with soft corners and air on both sides.
export function writeSectorPath({
  center,
  radius,
  layout,
  startShare,
  endShare,
  thickness,
  gap,
}: SectorRequest): string {
  const outer = radius + thickness / 2
  const inner = radius - thickness / 2
  const corner = Math.min(CORNER, thickness / 2)
  const { sweep } = DIAL_TURNS[layout]
  let airShare = gap / 2

  if (startShare == 0 && endShare == 1) {
    airShare = 0
  }

  function placePoint(place: {
    distance: number
    along: number
    from: number
  }) {
    const radians = (sweep / 180) * Math.PI
    const share = place.from + place.along / (place.distance * radians)

    return writePoint(
      readDialPoint({ center, radius: place.distance, layout, share }),
    )
  }

  const outerLargeArc = readLargeArc(layout, endShare - startShare)
  const start = startShare
  const end = endShare
  const air = airShare
  const deep = airShare + corner

  return [
    `M ${placePoint({ distance: outer, along: deep, from: start })}`,
    `A ${outer} ${outer} 0 ${outerLargeArc} 1 ${placePoint({ distance: outer, along: -deep, from: end })}`,
    `Q ${placePoint({ distance: outer, along: -air, from: end })} ${placePoint({ distance: outer - corner, along: -air, from: end })}`,
    `L ${placePoint({ distance: inner + corner, along: -air, from: end })}`,
    `Q ${placePoint({ distance: inner, along: -air, from: end })} ${placePoint({ distance: inner, along: -deep, from: end })}`,
    `A ${inner} ${inner} 0 ${outerLargeArc} 0 ${placePoint({ distance: inner, along: deep, from: start })}`,
    `Q ${placePoint({ distance: inner, along: air, from: start })} ${placePoint({ distance: inner + corner, along: air, from: start })}`,
    `L ${placePoint({ distance: outer - corner, along: air, from: start })}`,
    `Q ${placePoint({ distance: outer, along: air, from: start })} ${placePoint({ distance: outer, along: deep, from: start })}`,
    'Z',
  ].join(' ')
}

// Wide at its foot and thin at its tip, so it can be read from its shape alone.
export function writeNeedlePath({
  center,
  layout,
  length,
  share,
}: NeedleRequest): string {
  const tip = readDialPoint({ center, radius: length, layout, share })
  const across = (tip.y - center.y) / length
  const down = (center.x - tip.x) / length

  function placeBeside(point: DialPoint, distance: number) {
    return writePoint({
      x: point.x + across * distance,
      y: point.y + down * distance,
    })
  }

  return [
    `M ${placeBeside(center, NEEDLE_FOOT)}`,
    `L ${placeBeside(tip, NEEDLE_TIP)}`,
    `A ${NEEDLE_TIP} ${NEEDLE_TIP} 0 0 1 ${placeBeside(tip, -NEEDLE_TIP)}`,
    `L ${placeBeside(center, -NEEDLE_FOOT)}`,
    'Z',
  ].join(' ')
}

function readLargeArc(layout: GaugeLayout, share: number): 0 | 1 {
  if (DIAL_TURNS[layout].sweep * share > 180) {
    return 1
  }

  return 0
}

function writePoint({ x, y }: DialPoint): string {
  return `${roundPlace(x)} ${roundPlace(y)}`
}

function roundPlace(place: number): number {
  return Math.round(place * 100) / 100
}
