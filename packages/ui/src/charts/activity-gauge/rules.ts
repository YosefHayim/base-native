import { writeKnownAmount } from '../chart/amounts'

export interface ActivityGaugeRing {
  amount: number
  label: string
  maximum: number
}

interface GaugeSpace {
  side: number
  stroke: number
  // From one ring to the next, as high as one line of words.
  pitch: number
  ringCount: number
}

interface GaugeWords {
  title: string
  description: string
  rings: readonly ActivityGaugeRing[]
}

// The last quarter stays free, for the names.
const TURN_OF_A_FULL_RING = 0.75

// 0 is nothing yet, and 1 is reached. More than reached stays 1.
export function readPortion({ amount, maximum }: ActivityGaugeRing): number {
  if (maximum <= 0 || Number.isFinite(amount) == false) {
    return 0
  }

  return Math.min(Math.max(amount / maximum, 0), 1)
}

// Rings that find no room any more have no radius.
export function readRingRadius(place: number, space: GaugeSpace): number {
  const { side, stroke, pitch } = space

  return Math.max(side / 2 - stroke / 2 - place * pitch, 0)
}

// Inside the last ring, for the words in the middle.
export function readInnerWidth(space: GaugeSpace): number {
  const lastRadius = readRingRadius(space.ringCount - 1, space)

  return Math.max(2 * lastRadius - space.stroke, 0)
}

// How far the rings may move apart for large phone text, as a share of the side.
const LARGEST_WAY_TO_THE_LAST_RING = 0.25

// Names grow with the text of the phone, and their rings move apart with them.
// They stop when the middle would have no room left for its own words.
export function readNameScale(textScale: number, space: GaugeSpace): number {
  const wayToTheLastRing = (space.ringCount - 1) * space.pitch
  const largestWay = space.side * LARGEST_WAY_TO_THE_LAST_RING

  if (textScale <= 1 || wayToTheLastRing >= largestWay) {
    return 1
  }

  if (wayToTheLastRing == 0) {
    return textScale
  }

  return Math.min(textScale, largestWay / wayToTheLastRing)
}

// One dash as long as this part of the ring, and a gap that no second one fits.
export function writeRingDash(radius: number, portion: number): string {
  const wayAround = 2 * Math.PI * radius

  return `${wayAround * TURN_OF_A_FULL_RING * portion} ${wayAround}`
}

export function writeAmount({ amount, maximum }: ActivityGaugeRing): string {
  return `${writeKnownAmount(amount, String)} / ${maximum}`
}

// A screen reader hears the gauge as one picture with all its numbers.
export function writeSpokenGauge({
  title,
  description,
  rings,
}: GaugeWords): string {
  const spokenRings = rings.map(function sayRing(ring) {
    return `${ring.label} ${writeAmount(ring)}`
  })

  return [`${title} ${description}`, ...spokenRings].join(', ')
}
