import { keepBetween } from '../../device/keep-between'

export type PhotoTool = 'light' | 'contrast' | 'color' | 'warmth'

// Every amount goes from -100 to 100, and 0 leaves the photo as it is.
export type PhotoAmounts = Record<PhotoTool, number>

export type SomePhotoAmounts = Partial<PhotoAmounts>

export interface MixLayer {
  mode: 'soft-light' | 'color-burn' | 'color-dodge' | 'saturation' | 'normal'
  color: string
  opacity: number
}

interface PhotoSlide {
  startAmount: number
  movedAcross: number
  photoWidth: number
  isRightToLeft: boolean
}

export const PHOTO_TOOLS: readonly PhotoTool[] = [
  'light',
  'contrast',
  'color',
  'warmth',
]

export const MOST_AMOUNT = 100

// Five bands side by side fill the way from -100 to 100, so the middle of each
// stands above its own amount on the scale.
export const BAND_AMOUNTS: readonly number[] = [-80, -40, 0, 40, 80]

// Close to nothing is nothing, because that is what people look for.
const ZERO_HOLDS_WITHIN = 3

export function fillAmounts(amounts: SomePhotoAmounts): PhotoAmounts {
  return {
    light: keepAmount(amounts.light),
    contrast: keepAmount(amounts.contrast),
    color: keepAmount(amounts.color),
    warmth: keepAmount(amounts.warmth),
  }
}

export function keepAmount(amount = 0): number {
  const wholeAmount = Math.round(amount)

  return keepBetween(wholeAmount, -MOST_AMOUNT, MOST_AMOUNT)
}

export function findNearestBand(amount: number): number {
  let nearestBand = 0

  for (const [band, bandAmount] of BAND_AMOUNTS.entries()) {
    const nearestAmount = BAND_AMOUNTS[nearestBand] ?? 0
    const distance = Math.abs(bandAmount - amount)

    if (distance < Math.abs(nearestAmount - amount)) {
      nearestBand = band
    }
  }

  return nearestBand
}

// The photo is as wide as the scale under it, so the mark on the scale keeps up
// with the finger.
export function slideAmount(slide: PhotoSlide): number {
  const { startAmount, movedAcross, photoWidth, isRightToLeft } = slide
  let movedToMore = movedAcross

  if (isRightToLeft) {
    movedToMore = -movedAcross
  }

  const amountPerPoint = (2 * MOST_AMOUNT) / photoWidth
  const amount = keepAmount(startAmount + movedToMore * amountPerPoint)

  if (Math.abs(amount) < ZERO_HOLDS_WITHIN) {
    return 0
  }

  return amount
}

export function writeAmount(amount: number): string {
  if (amount > 0) {
    return `+${amount}`
  }

  if (amount < 0) {
    return `−${Math.abs(amount)}`
  }

  return '0'
}

// Plain colors that mix with the photo under them. Unlike filters, they look
// the same on iPhone, Android and the web.
export function listMixLayers(amounts: PhotoAmounts): MixLayer[] {
  const layers = [
    ...listLightLayers(amounts.light / MOST_AMOUNT),
    ...listContrastLayers(amounts.contrast / MOST_AMOUNT),
    ...listColorLayers(amounts.color / MOST_AMOUNT),
    ...listWarmthLayers(amounts.warmth / MOST_AMOUNT),
  ]

  return layers
}

function listLightLayers(share: number): MixLayer[] {
  if (share == 0) {
    return []
  }

  if (share < 0) {
    return [{ mode: 'soft-light', color: BLACK, opacity: -share * 0.85 }]
  }

  return [{ mode: 'soft-light', color: WHITE, opacity: share }]
}

// More contrast takes the same bit away from the dark end and the light end.
function listContrastLayers(share: number): MixLayer[] {
  if (share == 0) {
    return []
  }

  if (share < 0) {
    return [{ mode: 'normal', color: MIDDLE_GREY, opacity: -share * 0.5 }]
  }

  const cutAway = share * 0.22
  const burn = writeGrey(1 - cutAway)
  const dodge = writeGrey(cutAway / (1 - cutAway))

  return [
    { mode: 'color-burn', color: burn, opacity: 1 },
    { mode: 'color-dodge', color: dodge, opacity: 1 },
  ]
}

function listColorLayers(share: number): MixLayer[] {
  if (share == 0) {
    return []
  }

  if (share < 0) {
    return [{ mode: 'saturation', color: MIDDLE_GREY, opacity: -share }]
  }

  return [{ mode: 'saturation', color: FULL_COLOR, opacity: share * 0.28 }]
}

function listWarmthLayers(share: number): MixLayer[] {
  if (share == 0) {
    return []
  }

  if (share < 0) {
    return [{ mode: 'soft-light', color: COOL, opacity: -share * 0.6 }]
  }

  return [{ mode: 'soft-light', color: WARM, opacity: share * 0.8 }]
}

function writeGrey(brightness: number): string {
  const channel = Math.round(brightness * 255)

  return `rgb(${channel}, ${channel}, ${channel})`
}

const WHITE = '#ffffff'
const BLACK = '#000000'
const MIDDLE_GREY = '#808080'
const FULL_COLOR = '#ff0000'
const WARM = '#ff8a1f'
const COOL = '#2f9bff'
