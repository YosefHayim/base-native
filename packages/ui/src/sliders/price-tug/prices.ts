import type { Direction } from '../../design/direction'
import { keepBetween } from '../../device/keep-between'
import { readSidewaysStep } from '../../overlays/panel-keys'

interface TwoPrices {
  yourPrice: number
  theirPrice: number
}

interface PriceSpot extends TwoPrices {
  price: number
}

interface RopeSpot extends TwoPrices {
  place: number
  step: number
}

interface SteppedPrice extends PriceSpot {
  step: number
}

interface PressedKey extends SteppedPrice {
  key: string
  direction: Direction
}

// Where a price is on the rope: 0 is your price, 1 is theirs.
export function readPlace({ price, yourPrice, theirPrice }: PriceSpot): number {
  if (yourPrice == theirPrice) {
    return 0.5
  }

  const place = (price - yourPrice) / (theirPrice - yourPrice)

  return keepOnRope(place)
}

export function keepOnRope(place: number): number {
  return keepBetween(place, 0, 1)
}

export function readPriceAtPlace(spot: RopeSpot): number {
  const { place, yourPrice, theirPrice, step } = spot
  const price = yourPrice + place * (theirPrice - yourPrice)

  return snapPrice({ price, yourPrice, theirPrice, step })
}

// Steps are counted from your price. Their price can be reached too when it
// falls between two steps.
export function snapPrice(stepped: SteppedPrice): number {
  const { yourPrice, theirPrice, step } = stepped
  const price = keepBetweenPrices(stepped)

  if (step <= 0) {
    return roundToCents(price)
  }

  const stepCount = Math.round((price - yourPrice) / step)
  const steppedPrice = yourPrice + stepCount * step
  const distanceToTheirs = Math.abs(price - theirPrice)
  const distanceToStep = Math.abs(price - steppedPrice)

  if (distanceToTheirs <= distanceToStep) {
    return theirPrice
  }

  return roundToCents(steppedPrice)
}

// Left and right follow the picture, up and down follow the amount.
export function readKeyedPrice(pressed: PressedKey): number | null {
  const { key, price, yourPrice, theirPrice, step, direction } = pressed
  const stepToTheirs = step * Math.sign(theirPrice - yourPrice)

  switch (key) {
    case 'ArrowLeft':
    case 'ArrowRight':
      // Their price stands where a line of text ends.
      if (readSidewaysStep(key, direction == 'rtl') == 'forward') {
        return snapPrice({ ...pressed, price: price + stepToTheirs })
      }

      return snapPrice({ ...pressed, price: price - stepToTheirs })

    case 'ArrowUp':
      return snapPrice({ ...pressed, price: price + step })

    case 'ArrowDown':
      return snapPrice({ ...pressed, price: price - step })

    case 'Home':
      return Math.min(yourPrice, theirPrice)

    case 'End':
      return Math.max(yourPrice, theirPrice)

    default:
      return null
  }
}

export function writeGap(
  gap: number,
  formatPrice: (price: number) => string,
): string {
  const roundedGap = roundToCents(gap)
  const amount = formatPrice(Math.abs(roundedGap))

  if (roundedGap == 0) {
    return ''
  }

  if (roundedGap < 0) {
    return `−${amount}`
  }

  return `+${amount}`
}

export function keepBetweenPrices({
  price,
  yourPrice,
  theirPrice,
}: PriceSpot): number {
  const lowestPrice = Math.min(yourPrice, theirPrice)
  const highestPrice = Math.max(yourPrice, theirPrice)

  return keepBetween(price, lowestPrice, highestPrice)
}

function roundToCents(price: number): number {
  return Math.round(price * 100) / 100
}
