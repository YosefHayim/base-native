import { MONTHS_IN_YEAR } from '../../dates-and-times/time-units'
import { DIGITS } from '../../words-and-labels/characters'

export interface SavedCard {
  id: string
  // Visa, or the name the person gave it.
  brand: string
  lastDigits: string
  // 1 is January.
  expiryMonth: number
  expiryYear: number
  // The color of the real card, so it is found at a glance.
  color?: string
}

export type CardExpiry = 'valid' | 'soon' | 'expired'

const SHOWN_DIGITS = 4

// Even when an app sends the whole number by mistake, only its end is shown.
export function keepLastDigits(cardNumber: string): string {
  const digits = Array.from(cardNumber).filter(function isDigit(character) {
    return DIGITS.includes(character)
  })

  return digits.slice(-SHOWN_DIGITS).join('')
}

// A card works until the last day of its month. Without a day nobody knows.
export function readCardExpiry(
  card: SavedCard,
  today: Date | null,
): CardExpiry {
  if (today == null) {
    return 'valid'
  }

  const monthToday = countMonths(today.getFullYear(), today.getMonth() + 1)
  const lastMonth = countMonths(card.expiryYear, card.expiryMonth)

  if (lastMonth < monthToday) {
    return 'expired'
  }

  if (lastMonth <= monthToday + 1) {
    return 'soon'
  }

  return 'valid'
}

// 08/28, as it is printed on a card in every country.
export function writeExpiry({ expiryMonth, expiryYear }: SavedCard): string {
  const month = String(expiryMonth).padStart(2, '0')
  const year = String(expiryYear).slice(-2)

  return `${month}/${year}`
}

// The card that the arrow keys go to. Expired cards are passed over, and after
// the last one comes the first.
export function readNeighborCard(
  usableIds: readonly string[],
  fromId: string,
  step: 1 | -1,
): string | undefined {
  const fromIndex = usableIds.indexOf(fromId)
  const nextIndex = (fromIndex + step + usableIds.length) % usableIds.length

  return usableIds[nextIndex]
}

function countMonths(year: number, month: number): number {
  return year * MONTHS_IN_YEAR + month
}
