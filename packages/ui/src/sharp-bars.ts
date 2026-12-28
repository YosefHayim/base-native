export interface BarSizes {
  barWidth: number
  // From the start of one bar to the start of the next.
  barStep: number
}

interface SwellingBars {
  bars: readonly number[]
  // How many bars are played, such as 3.5 in the middle of the fourth.
  playedBars: number
  // From 0, still, to 1, playing.
  liveliness: number
}

// A length that ends on a whole pixel of this screen, so no edge is blurred.
export function snapToPixels(length: number, pixelDensity: number): number {
  return Math.round(length * pixelDensity) / pixelDensity
}

export function pickBarSizes(pixelDensity: number): BarSizes {
  const barWidth = snapToPixels(BAR_WIDTH, pixelDensity)
  const barGap = snapToPixels(BAR_GAP, pixelDensity)

  return { barWidth, barStep: barWidth + barGap }
}

// Only whole bars. The last one has no gap after it.
export function countBars(width: number, sizes: BarSizes): number {
  const lastGap = sizes.barStep - sizes.barWidth
  // Sizes such as 2.6666 add up to a little less than the width they fill.
  const roomForBars = (width + lastGap) / sizes.barStep + 0.001

  return Math.max(Math.floor(roomForBars), 0)
}

// Where the sound is now, the bars rise a little and sink again behind it.
export function swellAtHead({
  bars,
  playedBars,
  liveliness,
}: SwellingBars): number[] {
  return Array.from(bars.entries(), function swellBar([barNumber, level]) {
    const distance = barNumber + 0.5 - playedBars
    const nearness = Math.exp(-((distance / SWELL_REACH) ** 2))
    const swell = nearness * liveliness * (LEAST_SWELL + level * LEVEL_SWELL)

    return Math.min(level + swell, 1)
  })
}

const BAR_WIDTH = 3
const BAR_GAP = 2

// In bars to each side.
const SWELL_REACH = 2.4
const LEAST_SWELL = 0.06
const LEVEL_SWELL = 0.24
